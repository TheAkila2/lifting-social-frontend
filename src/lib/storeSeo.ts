import { headers } from 'next/headers'

// store.theliftingsocial.com serves the same /shop route tree as
// theliftingsocial.com/shop (rewritten by middleware.ts), but is meant to
// rank as its own destination under its own brand name ("LiftingSocial
// Store"), not as a duplicate of the main site - so every shop page needs a
// canonical URL and title that reflect whichever domain actually served the
// request, not the internal rewritten path.
export async function getStoreRequestContext() {
  const h = await headers()
  const host = h.get('x-public-host') || h.get('host') || 'theliftingsocial.com'
  const pathname = h.get('x-public-pathname') || '/'
  const isStore = host.startsWith('store.')
  const canonical = `https://${host}${pathname}`
  return { host, pathname, isStore, canonical }
}

export function storeBrandTitle(mainTitle: string, storeTitle: string, isStore: boolean) {
  return isStore ? storeTitle : mainTitle
}
