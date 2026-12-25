'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { FaStar, FaShoppingCart, FaDollarSign, FaBox, FaCalendar, FaRss } from 'react-icons/fa'
import api from '@/lib/api'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminStatCard from '@/components/admin/AdminStatCard'

interface ShopStats {
  orders: {
    total: number
    pending: number
    revenue: number
  }
  reviews: {
    total: number
    averageRating: number
  }
  wishlist: {
    totalItems: number
  }
  recentOrders: Array<{
    id: string
    order_number: string
    total: number
    order_status: string
    created_at: string
  }>
}

const StatCard = AdminStatCard

const statusColor: Record<string, string> = {
  pending: 'text-amber-600 bg-amber-50',
  processing: 'text-blue-600 bg-blue-50',
  shipped: 'text-purple-600 bg-purple-50',
  delivered: 'text-emerald-600 bg-emerald-50',
  cancelled: 'text-red-600 bg-red-50',
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ products: 0, rssFeeds: 0, events: 0 })
  const [shopStats, setShopStats] = useState<ShopStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const suppress = { headers: { 'X-Suppress-Global-Error': '1' } }

    Promise.allSettled([
      api.get('/products', suppress),
      api.get('/rss-feeds', suppress),
      api.get('/events', suppress),
    ]).then(([productsRes, rssFeedsRes, eventsRes]) => {
      const lenOf = (r: PromiseSettledResult<any>) =>
        r.status === 'fulfilled' && Array.isArray(r.value?.data) ? r.value.data.length : 0

      setStats({
        products: lenOf(productsRes),
        rssFeeds: lenOf(rssFeedsRes),
        events: lenOf(eventsRes),
      })
      setLoading(false)
    })

    api
      .get('/admin/stats/shop')
      .then((res) => setShopStats(res.data))
      .catch((err) => console.error('Failed to load shop stats', err))
  }, [])

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-2 pb-6 sm:pb-8">
      <AdminPageHeader
        title="Overview"
        subtitle={`Welcome back, ${user?.name || 'Admin'}. Use the sidebar to manage any section.`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <StatCard
          icon={FaDollarSign}
          label="Total Revenue"
          value={shopStats ? `LKR ${shopStats.orders.revenue.toLocaleString()}` : '—'}
          tint="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          icon={FaShoppingCart}
          label="Total Orders"
          value={shopStats?.orders.total ?? '—'}
          tint="bg-teal-500/10 text-teal-600"
        />
        <StatCard
          icon={FaStar}
          label="Avg. Rating"
          value={shopStats?.reviews.averageRating ?? '—'}
          tint="bg-amber-500/10 text-amber-600"
        />
        <StatCard
          icon={FaBox}
          label="Products Listed"
          value={loading ? '—' : stats.products}
          tint="bg-blue-500/10 text-blue-600"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <StatCard
          icon={FaShoppingCart}
          label="Pending Orders"
          value={shopStats?.orders.pending ?? '—'}
          tint="bg-amber-500/10 text-amber-600"
        />
        <StatCard
          icon={FaStar}
          label="Total Reviews"
          value={shopStats?.reviews.total ?? '—'}
          tint="bg-violet-500/10 text-violet-600"
        />
        <StatCard
          icon={FaCalendar}
          label="Total Events"
          value={loading ? '—' : stats.events}
          tint="bg-indigo-500/10 text-indigo-600"
        />
        <StatCard
          icon={FaRss}
          label="RSS Feeds"
          value={loading ? '—' : stats.rssFeeds}
          tint="bg-orange-500/10 text-orange-600"
        />
      </div>

      {shopStats && shopStats.recentOrders.length > 0 && (
        <div className="bg-white rounded-[14px] border border-zinc-200/80 shadow-soft overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-100">
            <h2 className="font-display font-semibold text-zinc-900">Recent Orders</h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {shopStats.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-zinc-900">{order.order_number}</p>
                  <p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${statusColor[order.order_status] || 'text-zinc-600 bg-zinc-100'}`}>
                    {order.order_status}
                  </span>
                  <p className="text-sm font-semibold text-zinc-900 w-24 text-right">
                    LKR {order.total.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
