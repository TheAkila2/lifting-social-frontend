import { NextRequest, NextResponse } from 'next/server'

// store.theliftingsocial.com is the same Next.js app/deployment as
// theliftingsocial.com, just aliased to a second domain - this rewrites its
// root and shop-category paths onto the existing /shop subtree so it feels
// like a standalone storefront, while leaving the main domain's routing
// (including theliftingsocial.com/shop itself) completely untouched.
const PASSTHROUGH_PREFIXES = [
  '/shop',
  '/cart',
  '/checkout',
  '/login',
  '/signup',
  '/dashboard',
  '/order-confirmation',
  '/payment-callback',
  '/admin',
  '/auth',
  '/api',
]

// Forwarded to every request so server components can recover the public,
// pre-rewrite URL (via next/headers) when building canonical links/metadata -
// after a rewrite, request.nextUrl inside a page reflects the *internal*
// /shop/* path, not what's actually in the visitor's address bar.
function withPublicUrlHeaders(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.set('x-public-pathname', request.nextUrl.pathname)
  headers.set('x-public-host', request.headers.get('host') || '')
  return headers
}

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || ''
  const headers = withPublicUrlHeaders(request)

  if (!host.startsWith('store.')) {
    return NextResponse.next({ request: { headers } })
  }

  const { pathname } = request.nextUrl

  // Static files in /public (images, fonts, etc.) have a real extension and
  // must be served as-is, never rewritten onto /shop/*.
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) return NextResponse.next({ request: { headers } })

  const isPassthrough = PASSTHROUGH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
  if (isPassthrough) return NextResponse.next({ request: { headers } })

  const url = request.nextUrl.clone()
  url.pathname = pathname === '/' ? '/shop' : `/shop${pathname}`
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
