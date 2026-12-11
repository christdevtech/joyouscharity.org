/**
 * Live Production Performance & Caching Verification Script.
 *
 * Verifies all 5 Cloudflare + Payload CMS optimization layers against a live origin:
 *  - Direct R2 custom domain (`media.joyouscharity.org`) CDN hits + 1-year TTL
 *  - Fallback `/api/media/file/*` immutable Cache-Control headers
 *  - RSC-safe `caches.default` HTML edge cache MISS -> HIT latency drop
 *  - Tracking param normalization (`?fbclid=...&utm_source=...` -> warm HIT)
 *  - Strict edge-cache bypasses for RSC headers, `?_rsc`, `/admin`, `/api`, `/search`, and auth cookies
 *
 * Usage:
 *   pnpm exec tsx scripts/verify-perf.ts https://joyouscharity.org
 */

const baseUrl = (process.argv[2] || 'https://joyouscharity.org').replace(/\/$/, '')
const r2Base = (process.argv[3] || 'https://media.joyouscharity.org').replace(/\/$/, '')

interface ProbeResult {
  status: number
  ms: number
  headers: Headers
  body: string
}

async function probe(url: string, init?: RequestInit): Promise<ProbeResult> {
  const start = performance.now()
  const res = await fetch(url, { redirect: 'manual', ...init })
  const body = await res.text()
  const ms = Math.round(performance.now() - start)
  return { status: res.status, ms, headers: res.headers, body }
}

async function main() {
  let failures = 0
  const check = (label: string, ok: boolean, detail: string) => {
    const icon = ok ? 'PASS' : 'FAIL'
    console.log(`[${icon}] ${label} — ${detail}`)
    if (!ok) failures += 1
  }

  console.log(`\n=== Live Performance & Cache Audit: ${baseUrl} ===\n`)

  // 1. Edge HTML Cache MISS -> HIT benchmark on /, /programs, /news
  for (const path of ['/', '/programs', '/news']) {
    const url = `${baseUrl}${path}`
    const r1 = await probe(url, { headers: { accept: 'text/html' } })
    const r2 = await probe(url, { headers: { accept: 'text/html' } })
    const r3 = await probe(url, { headers: { accept: 'text/html' } })
    const s1 = r1.headers.get('x-edge-cache') || 'none'
    const s2 = r2.headers.get('x-edge-cache') || 'none'
    const s3 = r3.headers.get('x-edge-cache') || 'none'
    check(
      `Edge HTML Cache ${path}`,
      r1.status === 200 && r2.status === 200 && (s2 === 'HIT' || s3 === 'HIT'),
      `1st=${s1} (${r1.ms}ms), 2nd=${s2} (${r2.ms}ms), 3rd=${s3} (${r3.ms}ms)`,
    )

    if (path === '/') {
      const hasR2Urls = r1.body.includes(`${r2Base}/`)
      const leakedImgApi = /<img[^>]+src=["'][^"']*\/api\/media\/file\//i.test(r1.body)
      check(
        'Homepage HTML serves direct R2 CDN URLs',
        hasR2Urls && !leakedImgApi,
        `contains ${r2Base}/=${hasR2Urls}, leaked /api/media/file/ in <img>=${leakedImgApi}`,
      )
    }
  }

  // 2. Normalized query param cache hit (strip fbclid & utm_source)
  const utmRes = await probe(`${baseUrl}/?fbclid=perfcheck123&utm_source=whatsapp`, {
    headers: { accept: 'text/html' },
  })
  const utmStatus = utmRes.headers.get('x-edge-cache') || 'none'
  check(
    'Query normalization strips fbclid/utm_* for warm HIT',
    utmRes.status === 200 && (utmStatus === 'HIT' || utmStatus === 'STALE'),
    `status=${utmRes.status}, x-edge-cache=${utmStatus} (${utmRes.ms}ms)`,
  )

  // 3. Strict RSC / Admin / API / Search / Auth Cookie Bypasses
  const bypassChecks: Array<{ label: string; url: string; headers?: Record<string, string> }> = [
    { label: 'Bypass RSC: 1 header', url: `${baseUrl}/programs`, headers: { rsc: '1' } },
    { label: 'Bypass ?_rsc query param', url: `${baseUrl}/programs?_rsc=check123` },
    {
      label: 'Bypass Next-Router-State-Tree header',
      url: `${baseUrl}/programs`,
      headers: { 'next-router-state-tree': '%5B%22%22%5D' },
    },
    {
      label: 'Bypass payload-token cookie',
      url: `${baseUrl}/`,
      headers: { accept: 'text/html', cookie: 'payload-token=test-session' },
    },
    {
      label: 'Bypass __prerender_bypass cookie',
      url: `${baseUrl}/`,
      headers: { accept: 'text/html', cookie: '__prerender_bypass=preview' },
    },
    { label: 'Bypass /admin', url: `${baseUrl}/admin`, headers: { accept: 'text/html' } },
    { label: 'Bypass /api/health', url: `${baseUrl}/api/health` },
    { label: 'Bypass /search', url: `${baseUrl}/search?q=school`, headers: { accept: 'text/html' } },
  ]

  for (const item of bypassChecks) {
    const res = await probe(item.url, { headers: item.headers })
    const edgeHeader = res.headers.get('x-edge-cache')
    check(
      item.label,
      edgeHeader !== 'HIT' && edgeHeader !== 'STALE',
      `HTTP ${res.status}, x-edge-cache=${edgeHeader ?? 'absent'} (${res.ms}ms)`,
    )
  }

  // 4. Direct Public R2 Custom Domain CDN & 1-Year Cache Rule (use GET so Cloudflare populates CDN)
  const sampleKey = '20210313_131541-1-scaled.jpg'
  const r2Url = `${r2Base}/${sampleKey}`
  const r2a = await probe(r2Url, { method: 'GET' })
  const r2b = await probe(r2Url, { method: 'GET' })
  const cfStatusB = r2b.headers.get('cf-cache-status') || 'none'
  const ccB = r2b.headers.get('cache-control') || 'none'
  check(
    'Direct R2 custom domain serves 200 + 1-year Cache Rule',
    r2a.status === 200 && r2b.status === 200 && cfStatusB === 'HIT' && /max-age=31536000/i.test(ccB),
    `1st=${r2a.headers.get('cf-cache-status') || 'none'} (${r2a.ms}ms), 2nd=${cfStatusB} (${r2b.ms}ms), cache-control="${ccB}"`,
  )

  // 5. Fallback /api/media/file/* immutable Cache-Control
  const fallbackRes = await probe(`${baseUrl}/api/media/file/${sampleKey}`, { method: 'GET' })
  const fallbackCC = fallbackRes.headers.get('cache-control') || 'none'
  check(
    'Fallback /api/media/file/* enforces immutable 1-year Cache-Control',
    fallbackRes.status === 200 && /max-age=31536000/i.test(fallbackCC) && /immutable/i.test(fallbackCC),
    `HTTP ${fallbackRes.status}, cache-control="${fallbackCC}" (${fallbackRes.ms}ms)`,
  )

  // 6. Private Volunteer CVs remain locked down (403)
  const privRes = await probe(`${baseUrl}/api/application-files`)
  check(
    'Private /api/application-files stays blocked (403)',
    privRes.status === 403,
    `HTTP ${privRes.status}`,
  )

  console.log(`\n=== Result: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`} ===\n`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
