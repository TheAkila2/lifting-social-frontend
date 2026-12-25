import type { Metadata } from 'next'

// A thin auth page offers no unique public content and was turning up as a
// bare, unbranded "Login" sitelink in search results - keep it out of the
// index entirely instead.
export const metadata: Metadata = {
  title: 'Sign In',
  robots: { index: false, follow: true },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children
}
