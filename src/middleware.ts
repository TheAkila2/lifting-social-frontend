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

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || ''
  if (!host.startsWith('store.')) return NextResponse.next()

  const { pathname } = request.nextUrl

  // Static files in /public (images, fonts, etc.) have a real extension and
  // must be served as-is, never rewritten onto /shop/*.
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) return NextResponse.next()

  const isPassthrough = PASSTHROUGH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
  if (isPassthrough) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = pathname === '/' ? '/shop' : `/shop${pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
