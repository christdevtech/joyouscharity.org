import { afterEach, describe, expect, it } from 'vitest'
import {
  buildNormalizedEdgeCacheKey,
  isCacheableHtmlResponse,
  normalizeEdgePathname,
  shouldBypassEdgeCache,
} from '@/lib/cache/edgeCache'
import { getMediaUrl, mapPublicR2Url } from '@/lib/utils'

const ORIGINAL_R2_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL

afterEach(() => {
  if (ORIGINAL_R2_URL === undefined) {
    delete process.env.NEXT_PUBLIC_R2_PUBLIC_URL
  } else {
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL = ORIGINAL_R2_URL
  }
})

describe('RSC-Safe Edge Cache Helpers', () => {
  it('normalizes pathnames and strips tracking query params while keeping sorted filter params', () => {
    expect(normalizeEdgePathname('/')).toBe('/')
    expect(normalizeEdgePathname('/programs///')).toBe('/programs')
    expect(
      buildNormalizedEdgeCacheKey(
        'https://joyouscharity.org/news/?utm_source=whatsapp&page=2&fbclid=xyz&category=education',
      ),
    ).toBe('https://joyouscharity.org/news?category=education&page=2')
    expect(buildNormalizedEdgeCacheKey('https://joyouscharity.org/?fbclid=test123')).toBe(
      'https://joyouscharity.org/',
    )
  })

  it('allows anonymous public HTML GET/HEAD requests into the edge cache', () => {
    expect(
      shouldBypassEdgeCache(
        new Request('https://joyouscharity.org/programs?fundraising=open', {
          method: 'GET',
          headers: { accept: 'text/html,application/xhtml+xml' },
        }),
      ),
    ).toBe(false)

    expect(
      shouldBypassEdgeCache(
        new Request('https://joyouscharity.org/', {
          method: 'HEAD',
        }),
      ),
    ).toBe(false)
  })

  it('strictly bypasses admin, api, search, thank-you, mutations, auth/preview cookies, and RSC requests', () => {
    const cases = [
      new Request('https://joyouscharity.org/admin'),
      new Request('https://joyouscharity.org/admin/collections/posts'),
      new Request('https://joyouscharity.org/api/health'),
      new Request('https://joyouscharity.org/api/donations/camerpay/webhook', { method: 'POST' }),
      new Request('https://joyouscharity.org/_next/static/chunk.js'),
      new Request('https://joyouscharity.org/search?q=school'),
      new Request('https://joyouscharity.org/donate/thank-you?reference=123'),
      new Request('https://joyouscharity.org/contact', { method: 'POST' }),
      new Request('https://joyouscharity.org/', {
        headers: { cookie: 'payload-token=jwt.abc.def' },
      }),
      new Request('https://joyouscharity.org/', {
        headers: { cookie: '__prerender_bypass=secret' },
      }),
      new Request('https://joyouscharity.org/programs', {
        headers: { rsc: '1' },
      }),
      new Request('https://joyouscharity.org/programs', {
        headers: { 'next-router-state-tree': '%5B%22%22%5D' },
      }),
      new Request('https://joyouscharity.org/programs?_rsc=1a2b3c'),
      new Request('https://joyouscharity.org/programs', {
        headers: { accept: 'application/json' },
      }),
      new Request('https://joyouscharity.org/?jet_download=3d4939d53fbb0c0900e6cf54511ba54904ec732a'),
      new Request('https://www.joyouscharity.org/'),
    ]

    for (const req of cases) {
      expect(shouldBypassEdgeCache(req), `Expected bypass for ${req.method} ${req.url}`).toBe(true)
    }
  })

  it('only caches 200 text/html responses without Set-Cookie or explicit X-Edge-No-Cache opt-out', () => {
    expect(
      isCacheableHtmlResponse(
        new Response('<html>ok</html>', {
          status: 200,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'private, no-cache, no-store, max-age=0, must-revalidate',
          },
        }),
      ),
    ).toBe(true)

    expect(
      isCacheableHtmlResponse(
        new Response('<html>ok</html>', {
          status: 200,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'set-cookie': 'session=abc',
          },
        }),
      ),
    ).toBe(false)

    expect(
      isCacheableHtmlResponse(
        new Response('<html>ok</html>', {
          status: 200,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'x-edge-no-cache': '1',
          },
        }),
      ),
    ).toBe(false)

    expect(
      isCacheableHtmlResponse(
        new Response('{"ok":true}', {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    ).toBe(false)
  })
})

describe('Direct Public R2 URL Mapping', () => {
  it('maps public media and documents routes to the R2 custom domain while keeping private files untouched', () => {
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL = 'https://media.joyouscharity.org/'

    expect(mapPublicR2Url('/api/media/file/20210313_131541-1-scaled.jpg')).toBe(
      'https://media.joyouscharity.org/20210313_131541-1-scaled.jpg',
    )
    expect(
      mapPublicR2Url('https://joyouscharity.org/api/documents/file/annual-report-2025.pdf'),
    ).toBe('https://media.joyouscharity.org/annual-report-2025.pdf')

    // Private volunteer CVs & applicant photos MUST stay behind Payload access control
    expect(mapPublicR2Url('/api/application-files/file/cv-jane.pdf')).toBe(
      '/api/application-files/file/cv-jane.pdf',
    )

    expect(
      getMediaUrl({
        url: '/api/media/file/hero.jpg',
        alt: 'Hero',
      })?.url,
    ).toBe('https://media.joyouscharity.org/hero.jpg')
  })

  it('keeps relative Payload URLs when NEXT_PUBLIC_R2_PUBLIC_URL is unset', () => {
    delete process.env.NEXT_PUBLIC_R2_PUBLIC_URL
    expect(mapPublicR2Url('/api/media/file/hero.jpg')).toBe('/api/media/file/hero.jpg')
  })
})
