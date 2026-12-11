/**
 * Reusable Live QA, Sitemap, Security & 136-Legacy-Redirect Verifier.
 *
 * Usage:
 *   npx tsx scripts/verify-live.ts https://joyouscharity-staging.michaelbellah5.workers.dev
 *   npx tsx scripts/verify-live.ts https://joyouscharity.org
 */
import { LEGACY_PATH_REDIRECTS, LEGACY_JET_DOWNLOAD_REDIRECTS } from '../src/lib/redirects/legacyRedirects'

const BASE_URL = (process.argv[2] || 'https://joyouscharity-staging.michaelbellah5.workers.dev').replace(/\/$/, '')

async function fetchWithTimeout(url: string, init?: RequestInit) {
  return fetch(url, {
    ...init,
    signal: AbortSignal.timeout(25000),
    headers: {
      'user-agent': 'JoyousCharity-QA-Verifier/1.0',
      ...(init?.headers || {}),
    },
  })
}

async function runWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++
      results[i] = await fn(items[i])
    }
  })
  await Promise.all(workers)
  return results
}

async function main() {
  console.log(`\n=== Live QA & Redirect Audit: ${BASE_URL} ===\n`)
  let failures = 0

  // 1. Health Endpoint
  console.log('[1/5] Checking /api/health...')
  const healthRes = await fetchWithTimeout(`${BASE_URL}/api/health`)
  const healthBody = await healthRes.text()
  if (healthRes.status !== 200) {
    console.error(`  FAIL /api/health -> HTTP ${healthRes.status}: ${healthBody.slice(0, 200)}`)
    failures++
  } else {
    console.log(`  PASS /api/health -> HTTP 200 (${healthBody.slice(0, 140)})`)
  }

  // 2. Core Frontend & Admin Routes
  console.log('\n[2/5] Checking core frontend & admin routes...')
  const coreRoutes = [
    '/',
    '/about',
    '/programs',
    '/programs?fundraising=open',
    '/programs/education',
    '/programs/women-and-widows-empowerment-machines',
    '/news',
    '/reports',
    '/gallery',
    '/team',
    '/team/atud-clovis-tendong',
    '/donate',
    '/volunteer',
    '/contact',
    '/robots.txt',
    '/admin',
  ]

  let sampleMediaPath: string | null = null
  for (const route of coreRoutes) {
    const res = await fetchWithTimeout(`${BASE_URL}${route}`, { redirect: 'follow' })
    const body = await res.text()
    const ok = res.status === 200
    if (!ok) {
      console.error(`  FAIL ${route} -> HTTP ${res.status}`)
      failures++
    } else {
      console.log(`  PASS ${route} -> HTTP 200 (${body.length} bytes)`)
      if (!sampleMediaPath && (route === '/' || route === '/programs')) {
        const directR2 = body.match(/https:\/\/media\.joyouscharity\.org\/[^"'\\)\s]+/)
        const fallbackApi = body.match(/\/api\/media\/file\/[^"'\\)\s]+/)
        if (directR2) sampleMediaPath = directR2[0]
        else if (fallbackApi) sampleMediaPath = fallbackApi[0]
      }
    }
  }

  // Check R2 media delivery if found
  if (sampleMediaPath) {
    const mediaTargetUrl = /^https?:\/\//i.test(sampleMediaPath)
      ? sampleMediaPath
      : `${BASE_URL}${sampleMediaPath}`
    const mediaRes = await fetchWithTimeout(mediaTargetUrl)
    const ct = mediaRes.headers.get('content-type') || ''
    if (mediaRes.status === 200 && ct.startsWith('image/')) {
      console.log(`  PASS R2 Media (${sampleMediaPath}) -> HTTP 200 (${ct})`)
    } else {
      console.error(`  FAIL R2 Media (${sampleMediaPath}) -> HTTP ${mediaRes.status} (${ct})`)
      failures++
    }
  } else {
    console.warn('  WARN Could not extract sample media URL from HTML')
  }

  // 3. Sitemap Completeness Audit (all categories + collections exposed)
  console.log('\n[3/5] Auditing /sitemap.xml category & collection coverage...')
  const sitemapRes = await fetchWithTimeout(`${BASE_URL}/sitemap.xml`)
  const sitemapXml = await sitemapRes.text()
  const urlCount = (sitemapXml.match(/<loc>/g) || []).length
  const requiredPatterns = [
    { label: 'Active fundraising filter', pattern: '/programs?fundraising=open' },
    { label: 'Program categories', pattern: '/programs?category=' },
    { label: 'News categories', pattern: '/news?category=' },
    { label: 'Report types', pattern: '/reports?type=' },
    { label: 'Report highlights', pattern: '/reports?highlight=' },
    { label: 'Gallery categories', pattern: '/gallery?category=' },
    { label: 'Individual programs', pattern: '/programs/education' },
    { label: 'Individual news posts', pattern: '/news/' },
    { label: 'Individual team profiles', pattern: '/team/atud-clovis-tendong' },
  ]
  if (sitemapRes.status !== 200) {
    console.error(`  FAIL /sitemap.xml -> HTTP ${sitemapRes.status}`)
    failures++
  } else {
    console.log(`  INFO /sitemap.xml returned ${urlCount} <loc> URLs`)
    for (const req of requiredPatterns) {
      if (sitemapXml.includes(req.pattern)) {
        console.log(`  PASS Sitemap exposes ${req.label} (${req.pattern})`)
      } else {
        console.error(`  FAIL Sitemap MISSING ${req.label} (${req.pattern})`)
        failures++
      }
    }
  }

  // 4. Security Check: Private Volunteer Application Files must reject unauthenticated access
  console.log('\n[4/5] Checking security boundaries (R2_PRIVATE /api/application-files)...')
  const privRes = await fetchWithTimeout(`${BASE_URL}/api/application-files`)
  if (privRes.status === 401 || privRes.status === 403) {
    console.log(`  PASS Unauthenticated /api/application-files -> HTTP ${privRes.status} (Protected)`)
  } else {
    const privJson = await privRes.text()
    console.error(`  FAIL /api/application-files returned HTTP ${privRes.status}: ${privJson.slice(0, 160)}`)
    failures++
  }

  // 5. Full 136-Legacy-Redirect Audit (127 WP paths + 9 ?jet_download hashes)
  console.log('\n[5/5] Auditing ALL legacy WordPress 301 redirects...')
  const pathEntries = Object.entries(LEGACY_PATH_REDIRECTS)
  const downloadEntries = Object.entries(LEGACY_JET_DOWNLOAD_REDIRECTS)

  const pathResults = await runWithConcurrency(pathEntries, 8, async ([from, expectedTo]) => {
    const url = `${BASE_URL}${from}`
    const res = await fetchWithTimeout(url, { redirect: 'manual' })
    const loc = res.headers.get('location') || ''
    const locPath = loc.replace(BASE_URL, '')
    const pass = (res.status === 301 || res.status === 308) && locPath === expectedTo
    return { from, expectedTo, status: res.status, locPath, pass }
  })

  const downloadResults = await runWithConcurrency(downloadEntries, 4, async ([hash, expectedTo]) => {
    const url = `${BASE_URL}/?jet_download=${hash}`
    const res = await fetchWithTimeout(url, { redirect: 'manual' })
    const loc = res.headers.get('location') || ''
    const locPath = loc.replace(BASE_URL, '')
    const pass = (res.status === 301 || res.status === 308) && locPath === expectedTo
    return { from: `/?jet_download=${hash}`, expectedTo, status: res.status, locPath, pass }
  })

  const allRedirectResults = [...pathResults, ...downloadResults]
  const passedRedirects = allRedirectResults.filter((r) => r.pass).length
  const failedRedirects = allRedirectResults.filter((r) => !r.pass)

  console.log(`  Redirects passed: ${passedRedirects}/${allRedirectResults.length}`)
  for (const f of failedRedirects.slice(0, 15)) {
    console.error(`  FAIL Redirect ${f.from} -> got HTTP ${f.status} "${f.locPath}", expected "${f.expectedTo}"`)
    failures++
  }
  if (failedRedirects.length > 15) {
    console.error(`  ...and ${failedRedirects.length - 15} more redirect failures.`)
    failures += failedRedirects.length - 15
  }

  console.log(`\n=== Audit Complete: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`} ===\n`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error('Fatal verifier error:', err)
  process.exit(1)
})
