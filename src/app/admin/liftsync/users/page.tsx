'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import api from '@/lib/api'
import { FaArrowLeft } from 'react-icons/fa'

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
      <div className="min-h-screen bg-gray-50 pt-28 pb-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-gray-600">Loading...</div>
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
    <div className="min-h-screen bg-gray-50 pt-28 pb-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
          <FaArrowLeft /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">LiftSync App Users</h1>
          <p className="text-gray-600">Everyone who has signed into the LiftSync desktop app</p>
        </div>

        <div className="card">
          {loading ? (
            <div className="text-gray-600 py-8 text-center">Loading...</div>
          ) : users.length === 0 ? (
            <div className="text-gray-600 py-8 text-center">No app users yet.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-100 text-left">
                  <th className="py-3 px-4 text-sm font-semibold text-gray-600">User</th>
                  <th className="py-3 px-4 text-sm font-semibold text-gray-600">Email</th>
                  <th className="py-3 px-4 text-sm font-semibold text-gray-600">Activation code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-gray-600">Joined</th>
                  <th className="py-3 px-4 text-sm font-semibold text-gray-600">Last seen</th>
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
                          <span className="font-medium text-gray-900">{u.name || '—'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{u.email}</td>
                      <td className="py-3 px-4 text-sm font-mono text-gray-600">{code?.code || '—'}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {u.last_seen_at ? new Date(u.last_seen_at).toLocaleDateString() : 'Never'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
