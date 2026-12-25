// Cookie helpers scoped to the parent domain (e.g. ".theliftingsocial.com")
// so auth/cart state set on theliftingsocial.com is readable on
// store.theliftingsocial.com and vice versa - localStorage/sessionStorage
// alone can't do this, they're strictly per-origin. Used as a sync layer
// alongside the existing localStorage reads/writes, not a replacement.

function rootDomain(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const host = window.location.hostname
  // Only set an explicit Domain for the real site; on localhost/IP/previews
  // leave it unset so the cookie just defaults to the current host.
  const match = host.match(/([a-z0-9-]+\.[a-z]{2,})$/i)
  if (!match || host === 'localhost') return undefined
  return `.${match[1]}`
}

export function setDomainCookie(name: string, value: string, days = 30) {
  if (typeof document === 'undefined') return
  const domain = rootDomain()
  const maxAge = days * 24 * 60 * 60
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `path=/`,
    `max-age=${maxAge}`,
    `SameSite=Lax`,
  ]
  if (domain) parts.push(`domain=${domain}`)
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') parts.push('Secure')
  document.cookie = parts.join('; ')
}

export function getDomainCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

export function removeDomainCookie(name: string) {
  if (typeof document === 'undefined') return
  const domain = rootDomain()
  const parts = [`${name}=`, `path=/`, `max-age=0`]
  if (domain) parts.push(`domain=${domain}`)
  document.cookie = parts.join('; ')
}
