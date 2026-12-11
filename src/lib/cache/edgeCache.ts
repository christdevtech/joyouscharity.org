/**
 * Single source of truth for Joyous Charity's RSC-safe Cloudflare Edge HTML Cache.
 *
 * Shared by:
 * - `custom-worker.ts` (Cloudflare Workers `caches.default` HTML read/write/SWR)
 * - `src/hooks/revalidateCollection.ts` & `src/hooks/revalidateGlobal.ts` (edge purge on CMS publish)
 * - Unit tests in `tests/int/`
 */

export const EDGE_CACHE_FRESH_SECONDS = 60
export const EDGE_CACHE_MAX_AGE_SECONDS = 600

export const EDGE_CACHE_HEADER_STATUS = 'X-Edge-Cache'
export const EDGE_CACHE_HEADER_STORED_AT = 'X-Edge-Cached-At'

/**
 * Only these frontend filter/pagination query params affect public HTML output.
 * Tracking parameters (`utm_*`, `fbclid`, `gclid`, etc.) are stripped so viral/shared
 * links from WhatsApp, Facebook, LinkedIn, and email campaigns hit the warm edge cache.
 */
export const ALLOWED_CACHE_QUERY_PARAMS = [
  'campaign',
  'category',
  'fundraising',
  'group',
  'highlight',
  'page',
  'type',
] as const

const ALLOWED_QUERY_SET = new Set<string>(ALLOWED_CACHE_QUERY_PARAMS)

const BYPASS_PATH_PREFIXES = ['/admin', '/api', '/_next', '/search', '/donate/thank-you']

const STATIC_EXTENSION_RE =
  /\.(?:js|mjs|cjs|css|map|json|xml|txt|ico|png|jpe?g|webp|avif|gif|svg|woff2?|ttf|eot|pdf|mp4|webm|webmanifest)$/i

const AUTH_OR_PREVIEW_COOKIE_RE = /(?:^|;\s*)(?:payload-token|__prerender_bypass|__next_preview_data)=/i

/**
 * Normalizes a pathname by removing redundant trailing slashes (except root `/`).
 */
export function normalizeEdgePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  const withLeading = pathname.startsWith('/') ? pathname : `/${pathname}`
  const trimmed = withLeading.replace(/\/+$/, '')
  return trimmed || '/'
}

/**
 * Builds a canonical cache key URL using the normalized pathname and sorted
 * allow-listed query parameters only.
 */
export function buildNormalizedEdgeCacheKey(
  urlOrPath: string | URL,
  fallbackOrigin = 'https://joyouscharity.org',
): string {
  const baseOrigin = fallbackOrigin.replace(/\/$/, '')
  const url =
    urlOrPath instanceof URL
      ? new URL(urlOrPath.toString())
      : /^https?:\/\//i.test(urlOrPath)
        ? new URL(urlOrPath)
        : new URL(urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`, baseOrigin)

  const normalizedPath = normalizeEdgePathname(url.pathname)
  const keptParams: Array<[string, string]> = []

  for (const [key, value] of url.searchParams.entries()) {
    if (ALLOWED_QUERY_SET.has(key) && value !== '') {
      keptParams.push([key, value])
    }
  }

  keptParams.sort(([aKey, aVal], [bKey, bVal]) =>
    aKey === bKey ? aVal.localeCompare(bVal) : aKey.localeCompare(bKey),
  )

  const out = new URL(normalizedPath, url.origin)
  for (const [key, value] of keptParams) {
    out.searchParams.append(key, value)
  }

  return out.toString()
}

/**
 * Determines whether an incoming request MUST bypass the edge HTML cache.
 *
 * Strictly bypasses:
 * - Any non-GET / non-HEAD method (mutations, POST, PUT, DELETE, etc.)
 * - Admin, API, Next internals, `/search`, `/donate/thank-you`, and static file extensions
 * - Authenticated Payload sessions (`payload-token=`) or Next.js draft/preview cookies
 * - Next.js App Router RSC / prefetch / router-state requests (headers OR `?_rsc` param)
 * - Requests with explicit `Accept` headers that do not accept `text/html` or a wildcard media range
 */
export function shouldBypassEdgeCache(request: Request): boolean {
  const method = request.method.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') return true

  const url = new URL(request.url)

  // Always let `www.` hostnames pass through to canonical 301 redirect
  if (url.hostname.toLowerCase().startsWith('www.')) return true

  // Always let legacy WordPress `/?jet_download=<hash>` links reach 301 redirect middleware
  if (url.searchParams.has('jet_download')) return true

  const pathname = normalizeEdgePathname(url.pathname)

  for (const prefix of BYPASS_PATH_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return true
    }
  }

  if (STATIC_EXTENSION_RE.test(pathname)) return true

  // Next.js App Router RSC payload requests MUST never be mixed with HTML cache
  if (url.searchParams.has('_rsc')) return true
  if (
    request.headers.get('rsc') ||
    request.headers.get('next-router-state-tree') ||
    request.headers.get('next-router-prefetch') ||
    request.headers.get('next-router-segment-prefetch') ||
    request.headers.get('next-url')
  ) {
    return true
  }

  // Authenticated CMS users or draft preview sessions MUST always see live origin data
  const cookie = request.headers.get('cookie') || ''
  if (cookie && AUTH_OR_PREVIEW_COOKIE_RE.test(cookie)) {
    return true
  }

  if (request.headers.has('authorization')) return true

  // Only cache HTML document requests
  const accept = request.headers.get('accept')
  if (accept && !accept.includes('text/html') && !accept.includes('*/*')) {
    return true
  }

  return false
}

/**
 * Validates whether a response returned by OpenNext is safe to store in `caches.default`.
 *
 * Note: Next.js App Router emits `Cache-Control: private, no-cache, no-store, max-age=0`
 * on all `force-dynamic` routes even for anonymous public pages. Request-level eligibility
 * (anonymous GET/HEAD, non-admin/api/search/RSC, no auth/preview cookies) is strictly
 * enforced by `shouldBypassEdgeCache()` before calling OpenNext; here we guard against
 * non-200s, non-HTML payloads, `Set-Cookie` responses, and explicit `X-Edge-No-Cache: 1`.
 */
export function isCacheableHtmlResponse(response: Response): boolean {
  if (response.status !== 200) return false

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('text/html')) return false

  if (response.headers.has('set-cookie')) return false

  if (response.headers.get('x-edge-no-cache') === '1') return false

  return true
}

/**
 * Safely returns Cloudflare Workers' `caches.default` if running inside `workerd`,
 * or `null` when invoked from Node.js / local CLI / tests.
 */
export function getWorkersDefaultCache(): Cache | null {
  try {
    const globalCaches = (globalThis as unknown as { caches?: { default?: Cache } }).caches
    return globalCaches?.default ?? null
  } catch {
    return null
  }
}

/**
 * Purges normalized public HTML entries from Cloudflare `caches.default`
 * when Payload CMS content or globals are modified/deleted.
 */
export async function purgeEdgeCachePaths(
  paths: string[],
  origin?: string,
): Promise<number> {
  const edgeCache = getWorkersDefaultCache()
  if (!edgeCache || paths.length === 0) return 0

  const siteOrigin = (
    origin ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'https://joyouscharity.org'
  ).replace(/\/$/, '')

  const uniqueKeys = new Set<string>()
  for (const rawPath of paths) {
    if (!rawPath) continue
    uniqueKeys.add(buildNormalizedEdgeCacheKey(rawPath, siteOrigin))
  }

  let deleted = 0
  await Promise.all(
    [...uniqueKeys].map(async (key) => {
      try {
        const ok = await edgeCache.delete(new Request(key, { method: 'GET' }))
        if (ok) deleted += 1
      } catch {
        // Non-fatal: individual PoP cache purge error should never fail a CMS save
      }
    }),
  )

  return deleted
}
