'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import {
  FaBox, FaGift, FaRss, FaUserTie, FaCalendar, FaNewspaper, FaImages,
  FaPhotoVideo, FaLayerGroup, FaShoppingCart, FaStar, FaKey, FaUsers,
  FaSync, FaTachometerAlt, FaBars, FaTimes, FaSignOutAlt,
} from 'react-icons/fa'

// Single source of truth for admin navigation - every admin page should be
// reachable from here instead of only being linked from the dashboard home,
// which was the previous pattern (no shared nav meant some pages were only
// discoverable if you already knew the URL).
const NAV_SECTIONS: { label: string; items: { name: string; href: string; icon: any }[] }[] = [
  {
    label: '',
    items: [{ name: 'Overview', href: '/admin', icon: FaTachometerAlt }],
  },
  {
    label: 'Catalog',
    items: [
      { name: 'Products', href: '/admin/products', icon: FaBox },
      { name: 'Bundles', href: '/admin/bundles', icon: FaGift },
      { name: 'Coaches', href: '/admin/coaches', icon: FaUserTie },
    ],
  },
  {
    label: 'Content',
    items: [
      { name: 'Events', href: '/admin/events', icon: FaCalendar },
      { name: 'Articles', href: '/admin/articles', icon: FaNewspaper },
      { name: 'RSS Feeds', href: '/admin/rss-feeds', icon: FaRss },
      { name: 'Hero Carousel', href: '/admin/hero-carousel', icon: FaImages },
      { name: 'Gallery', href: '/admin/gallery', icon: FaPhotoVideo },
      { name: 'Media Galleries', href: '/admin/media-galleries', icon: FaLayerGroup },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { name: 'Orders', href: '/admin/orders', icon: FaShoppingCart },
      { name: 'Reviews', href: '/admin/reviews', icon: FaStar },
    ],
  },
  {
    label: 'LiftSync',
    items: [
      { name: 'Activation Codes', href: '/admin/liftsync/codes', icon: FaKey },
      { name: 'App Users', href: '/admin/liftsync/users', icon: FaUsers },
    ],
  },
  {
    label: 'System',
    items: [{ name: 'Sync', href: '/admin/sync', icon: FaSync }],
  },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/login?redirect=/admin')
    }
  }, [user, isLoading, router])

  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  if (isLoading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-900" />
      </div>
    )
  }

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href))

  const sidebarContent = (
    <>
      <div className="px-5 py-6 border-b border-zinc-800">
        <p className="text-white font-display font-bold text-lg">Lifting Social</p>
        <p className="text-zinc-400 text-xs mt-0.5">Admin Dashboard</p>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label || 'root'}>
            {section.label && (
              <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-sm font-medium transition-colors ${
                      active
                        ? 'bg-white text-zinc-900'
                        : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <Icon className="text-[13px] shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-zinc-800">
        <div className="px-2.5 mb-2">
          <p className="text-white text-sm font-medium truncate">{user.name || 'Admin'}</p>
          <p className="text-zinc-500 text-xs truncate">{user.email}</p>
        </div>
        <button
          onClick={() => {
            logout()
            router.push('/login')
          }}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <FaSignOutAlt className="text-[13px]" />
          Log Out
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-zinc-50 pt-[88px] sm:pt-[96px]">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-[88px] sm:top-[96px] z-30 bg-zinc-900 px-4 py-3 flex items-center justify-between">
        <p className="text-white font-display font-bold">Admin</p>
        <button
          onClick={() => setMobileNavOpen(true)}
          className="text-white p-1.5"
          aria-label="Open admin menu"
        >
          <FaBars />
        </button>
      </div>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-zinc-900 fixed top-[88px] sm:top-[96px] bottom-0 left-0">
          {sidebarContent}
        </aside>

        {/* Mobile sidebar drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="w-72 bg-zinc-900 flex flex-col h-full">
              <div className="flex items-center justify-end px-3 pt-3">
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="text-zinc-400 hover:text-white p-1.5"
                  aria-label="Close admin menu"
                >
                  <FaTimes />
                </button>
              </div>
              {sidebarContent}
            </div>
            <div className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          </div>
        )}

        {/* Content */}
        <main className="flex-1 lg:ml-60 min-w-0">{children}</main>
      </div>
    </div>
  )
}
