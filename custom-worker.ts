/**
 * RSC-safe Cloudflare Workers entrypoint wrapping OpenNext (`.open-next/worker.js`).
 *
 * Adds a fast `caches.default` HTML edge cache with stale-while-revalidate for
 * anonymous public HTML `GET`/`HEAD` requests, while strictly bypassing `/admin`,
 * `/api`, `/_next`, `/search`, `/donate/thank-you`, mutations, authenticated/preview
 * cookies, and all Next.js App Router RSC headers & `?_rsc` queries.
 *
 * Re-exports OpenNext Durable Objects (`DOQueueHandler`, `DOShardedTagCache`) and
 * `BucketCachePurge` so Wrangler binds them cleanly.
 */

import openNextWorker, { BucketCachePurge, DOQueueHandler, DOShardedTagCache } from './.open-next/worker.js'
import {
  buildNormalizedEdgeCacheKey,
  EDGE_CACHE_FRESH_SECONDS,
  EDGE_CACHE_HEADER_STATUS,
  EDGE_CACHE_HEADER_STORED_AT,
  EDGE_CACHE_MAX_AGE_SECONDS,
  getWorkersDefaultCache,
  isCacheableHtmlResponse,
  shouldBypassEdgeCache,
} from './src/lib/cache/edgeCache'

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache }

const CLIENT_VARY = 'RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept-Encoding'
const CLIENT_CACHE_CONTROL = `public, max-age=0, s-maxage=${EDGE_CACHE_FRESH_SECONDS}, stale-while-revalidate=${EDGE_CACHE_MAX_AGE_SECONDS}`

/**
 * Builds a clean `caches.default`-compatible clone (Cloudflare's Cache API requires
 * `Vary` to only contain `Accept-Encoding` and needs explicit `max-age` for TTL).
 */
function buildCacheableClone(originResponse: Response): Response {
  const headers = new Headers(originResponse.headers)
  headers.set('Cache-Control', `public, max-age=${EDGE_CACHE_MAX_AGE_SECONDS}`)
  headers.set('Vary', 'Accept-Encoding')
  headers.set(EDGE_CACHE_HEADER_STORED_AT, String(Date.now()))
  headers.delete('set-cookie')

  return new Response(originResponse.clone().body, {
    status: originResponse.status,
    statusText: originResponse.statusText,
    headers,
  })
}

/**
 * Formats an outgoing client response with RSC-safe `Vary` and diagnostic edge cache header.
 */
function buildClientResponse(
  sourceResponse: Response,
  cacheStatus: 'HIT' | 'STALE' | 'MISS' | 'BYPASS',
  isHead: boolean,
): Response {
  const headers = new Headers(sourceResponse.headers)
  headers.set(EDGE_CACHE_HEADER_STATUS, cacheStatus)
  if (cacheStatus !== 'BYPASS') {
    headers.set('Vary', CLIENT_VARY)
    headers.set('Cache-Control', CLIENT_CACHE_CONTROL)
  }

  return new Response(isHead ? null : sourceResponse.body, {
    status: sourceResponse.status,
    statusText: sourceResponse.statusText,
    headers,
  })
}

async function fetchAndStoreEdgeCache(
  request: Request,
  env: CloudflareEnv,
  ctx: ExecutionContext,
  edgeCache: Cache,
  cacheKeyRequest: Request,
): Promise<Response> {
  // Always request fresh HTML from OpenNext using a clean GET request for background refreshes
  const originRequest =
    request.method.toUpperCase() === 'GET'
      ? request
      : new Request(cacheKeyRequest.url, { method: 'GET', headers: request.headers })

  const originResponse: Response = await openNextWorker.fetch(originRequest, env, ctx)

  if (isCacheableHtmlResponse(originResponse)) {
    const toStore = buildCacheableClone(originResponse)
    ctx.waitUntil(
      edgeCache.put(cacheKeyRequest, toStore).catch(() => {
        // Ignore transient Cache API write errors
      }),
    )
  }

  return originResponse
}

const PUBLIC_R2_FALLBACK_RE = /^\/api\/(?:media|documents)\/file\/(.+)$/i

/**
 * Handles fallback `GET`/`HEAD` requests to legacy `/api/media/file/*` or
 * `/api/documents/file/*` URLs directly from the public R2 bucket with immutable
 * 1-year `Cache-Control` (never touches D1/Next.js and never exposes `R2_PRIVATE`).
 */
async function handlePublicR2Fallback(
  request: Request,
  env: CloudflareEnv,
): Promise<Response | null> {
  const method = request.method.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') return null
  if (!env.R2) return null

  const url = new URL(request.url)
  const match = url.pathname.match(PUBLIC_R2_FALLBACK_RE)
  if (!match?.[1]) return null

  let key: string
  try {
    key = decodeURIComponent(match[1])
  } catch {
    key = match[1]
  }

  const obj = method === 'HEAD' ? await env.R2.head(key) : await env.R2.get(key)
  if (!obj) {
    return new Response('Not Found', { status: 404 })
  }

  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('etag', obj.httpEtag)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  if (!headers.has('content-type') && key.toLowerCase().endsWith('.pdf')) {
    headers.set('content-type', 'application/pdf')
  }

  return new Response(method === 'HEAD' ? null : (obj as R2ObjectBody).body, {
    status: 200,
    headers,
  })
}

const worker: ExportedHandler<CloudflareEnv> = {
  async fetch(request, env, ctx) {
    // Serve fallback public R2 media/documents URLs with immutable 1-year caching
    // when `disablePayloadAccessControl: true` directs primary URLs to media.joyouscharity.org
    if (env.NEXT_PUBLIC_R2_PUBLIC_URL) {
      const r2Fallback = await handlePublicR2Fallback(request, env)
      if (r2Fallback) return r2Fallback
    }

    if (shouldBypassEdgeCache(request)) {
      const response: Response = await openNextWorker.fetch(request, env, ctx)
      return response
    }

    const edgeCache = getWorkersDefaultCache()
    if (!edgeCache) {
      return openNextWorker.fetch(request, env, ctx)
    }

    const isHead = request.method.toUpperCase() === 'HEAD'
    const normalizedKey = buildNormalizedEdgeCacheKey(request.url)
    const cacheKeyRequest = new Request(normalizedKey, { method: 'GET' })

    const cached = await edgeCache.match(cacheKeyRequest)
    if (cached) {
      const storedAt = Number(cached.headers.get(EDGE_CACHE_HEADER_STORED_AT) || '0')
      const ageSeconds = storedAt > 0 ? (Date.now() - storedAt) / 1000 : 0

      if (ageSeconds > EDGE_CACHE_FRESH_SECONDS) {
        // Stale-while-revalidate: serve immediately, refresh in background
        ctx.waitUntil(
          fetchAndStoreEdgeCache(request, env, ctx, edgeCache, cacheKeyRequest).catch(() => {
            // Non-fatal background refresh error
          }),
        )
        return buildClientResponse(cached, 'STALE', isHead)
      }

      return buildClientResponse(cached, 'HIT', isHead)
    }

    // Cache MISS: for HEAD requests pass through without writing empty body to GET cache
    if (isHead) {
      const headRes: Response = await openNextWorker.fetch(request, env, ctx)
      return buildClientResponse(headRes, 'MISS', true)
    }

    const originResponse = await fetchAndStoreEdgeCache(
      request,
      env,
      ctx,
      edgeCache,
      cacheKeyRequest,
    )

    return buildClientResponse(
      originResponse,
      isCacheableHtmlResponse(originResponse) ? 'MISS' : 'BYPASS',
      false,
    )
  },
}

export default worker
