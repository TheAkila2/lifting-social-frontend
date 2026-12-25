'use client'

import { usePathname } from 'next/navigation'
import Footer from '@/components/layout/Footer'

// The admin dashboard has its own sidebar shell and isn't meant to funnel
// visitors toward marketing links/newsletter signup, so the public footer
// is hidden there.
export default function ConditionalFooter() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) return null
  return <Footer />
}
