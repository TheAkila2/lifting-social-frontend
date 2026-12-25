'use client'

import { usePathname } from 'next/navigation'
import TrustBar from '@/components/layout/TrustBar'

// The admin dashboard's sidebar assumes only the AnnouncementBar + Navbar sit
// above it (see the top offset in admin/layout.tsx) - the public TrustBar
// rendering globally on top of that pushed real content down without the
// sidebar knowing, so the two visually collided. Hidden on /admin instead of
// trying to keep the offsets in sync.
export default function ConditionalTrustBar() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) return null
  return <TrustBar />
}
