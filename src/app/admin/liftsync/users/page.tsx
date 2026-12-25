'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminCard from '@/components/admin/AdminCard'

interface AppUser {
  id: string
  email: string
  name: string | null
  avatar: string | null
  created_at: string
  last_seen_at: string | null
  liftsync_activation_codes: { code: string; status: 'active' | 'revoked'; expires_at: string }[]
}

export default function LiftSyncUsersPage() {
  const { user } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 pt-6 pb-12">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-zinc-600">Loading...</div>
        </div>
      </div>
    )
  }

  return <UsersContent />
}

function UsersContent() {
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/liftsync/users')
      setUsers(res.data)
    } catch (err) {
      console.error('Failed to load LiftSync app users', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="min-h-screen bg-zinc-50 pt-6 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <AdminPageHeader title="LiftSync App Users" subtitle="Everyone who has signed into the LiftSync desktop app" />

        <AdminCard>
          {loading ? (
            <div className="text-zinc-600 py-8 text-center">Loading...</div>
          ) : users.length === 0 ? (
            <div className="text-zinc-600 py-8 text-center">No app users yet.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-100 text-left">
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">User</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Email</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Activation code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Joined</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const code = u.liftsync_activation_codes?.[0]
                  return (
                    <tr key={u.id} className="border-b border-zinc-50 last:border-0">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {u.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.avatar} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-zinc-200" />
                          )}
                          <span className="font-medium text-zinc-900">{u.name || '—'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-zinc-600">{u.email}</td>
                      <td className="py-3 px-4 text-sm font-mono text-zinc-600">{code?.code || '—'}</td>
                      <td className="py-3 px-4 text-sm text-zinc-600">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-zinc-600">
                        {u.last_seen_at ? new Date(u.last_seen_at).toLocaleDateString() : 'Never'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </AdminCard>
      </div>
    </div>
  )
}
