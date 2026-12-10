import { NextResponse, type NextRequest } from 'next/server'
import { resolveLegacyRedirect } from '@/lib/redirects/legacyRedirects'

/**
 * Edge Middleware — Layer 2 Permanent 301 Redirects.
 * Catches all 126+ legacy WordPress paths, emoji slugs, /disabilitiy/ typo,
 * and ?jet_download=<hash> PDF links before hitting page rendering.
 *
 * Kept as Edge `middleware.ts` for full `@opennextjs/cloudflare` compatibility.
 */
export function middleware(request: NextRequest) {
  const { hostname, pathname, search, searchParams } = request.nextUrl

  // Canonicalize www.joyouscharity.org -> https://joyouscharity.org (301)
  if (hostname === 'www.joyouscharity.org' && !pathname.startsWith('/api/donations/camerpay/webhook')) {
    const canonical = new URL(`https://joyouscharity.org${pathname}${search}`)
    return NextResponse.redirect(canonical, 301)
  }

  // Skip Next.js internals, Payload Admin, and API endpoints
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api')
  ) {
    return NextResponse.next()
  }

  const destination = resolveLegacyRedirect(pathname, searchParams)
  if (destination) {
    const targetUrl = new URL(destination, request.url)
    return NextResponse.redirect(targetUrl, 301)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/|admin/).*)'],
}
