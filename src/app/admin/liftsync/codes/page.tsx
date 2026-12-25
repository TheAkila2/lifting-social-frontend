'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import api from '@/lib/api'
import { FaPlus, FaCopy, FaBan } from 'react-icons/fa'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminCard from '@/components/admin/AdminCard'

interface ActivationCode {
  id: string
  code: string
  expires_at: string
  status: 'active' | 'revoked'
  note: string | null
  created_at: string
  source: 'admin' | 'self_serve'
  liftsync_app_users: { email: string; name: string | null } | null
}

function SourceBadge({ source }: { source: ActivationCode['source'] }) {
  if (source === 'self_serve') {
    return <span className="badge bg-blue-100 text-blue-700">Self-serve</span>
  }
  return <span className="badge badge-default">Admin</span>
}

function StatusBadge({ code }: { code: ActivationCode }) {
  const expired = new Date(code.expires_at) <= new Date()
  if (code.status === 'revoked') {
    return <span className="badge bg-red-100 text-red-700">Revoked</span>
  }
  if (expired) {
    return <span className="badge badge-default">Expired</span>
  }
  return <span className="badge badge-success">Active</span>
}

export default function LiftSyncCodesPage() {
  const { user } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 pt-2 pb-12">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-zinc-600">Loading...</div>
        </div>
      </div>
    )
  }

  return <CodesContent />
}

function CodesContent() {
  const [codes, setCodes] = useState<ActivationCode[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ expiresAt: '', note: '', count: '1' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/liftsync/codes')
      setCodes(res.data)
    } catch (err) {
      console.error('Failed to load activation codes', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await api.post('/admin/liftsync/codes', {
        expiresAt: new Date(form.expiresAt).toISOString(),
        note: form.note || undefined,
        count: Number(form.count) || 1,
      })
      setForm({ expiresAt: '', note: '', count: '1' })
      setShowForm(false)
      await load()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to generate codes')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm('Revoke this activation code? The assigned user will lose access the next time the app checks in online.')) return
    try {
      await api.patch(`/admin/liftsync/codes/${id}`, { status: 'revoked' })
      await load()
    } catch (err) {
      console.error('Failed to revoke code', err)
    }
  }

  function handleCopy(code: string) {
    navigator.clipboard.writeText(code)
  }

  const now = new Date()
  const activeCount = codes.filter((c) => c.status === 'active' && new Date(c.expires_at) > now).length
  const expiringSoonCount = codes.filter(
    (c) => c.status === 'active' && new Date(c.expires_at) > now && new Date(c.expires_at).getTime() - now.getTime() < 7 * 24 * 60 * 60 * 1000
  ).length
  const revokedCount = codes.filter((c) => c.status === 'revoked').length

  return (
    <div className="min-h-screen bg-zinc-50 pt-2 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <AdminPageHeader
          title="LiftSync Licenses"
          subtitle="Generate and manage desktop app activation codes"
          actions={
            <button
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm px-4 py-2.5 rounded-[10px] transition-colors"
            >
              <FaPlus className="text-xs" /> Generate Codes
            </button>
          }
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <AdminCard>
            <div className="text-sm text-zinc-500 mb-1">Total codes</div>
            <div className="text-3xl font-bold text-zinc-900">{codes.length}</div>
          </AdminCard>
          <AdminCard>
            <div className="text-sm text-zinc-500 mb-1">Active</div>
            <div className="text-3xl font-bold text-green-600">{activeCount}</div>
          </AdminCard>
          <AdminCard>
            <div className="text-sm text-zinc-500 mb-1">Expiring in 7 days</div>
            <div className="text-3xl font-bold text-amber-600">{expiringSoonCount}</div>
          </AdminCard>
          <AdminCard>
            <div className="text-sm text-zinc-500 mb-1">Revoked</div>
            <div className="text-3xl font-bold text-red-600">{revokedCount}</div>
          </AdminCard>
        </div>

        {showForm && (
          <AdminCard className="mb-6 max-w-xl">
            <h2 className="text-lg font-display font-semibold text-zinc-900 mb-4">Generate activation codes</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Expires on *</label>
                <input
                  type="date"
                  required
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  className="w-full rounded-[8px] border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Note (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Colombo Open 2026"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full rounded-[8px] border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.count}
                  onChange={(e) => setForm({ ...form, count: e.target.value })}
                  className="w-full rounded-[8px] border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex gap-3">
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Generating…' : 'Generate'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-3 text-sm font-medium text-zinc-600 hover:text-zinc-900"
                >
                  Cancel
                </button>
              </div>
            </form>
          </AdminCard>
        )}

        <AdminCard>
          {loading ? (
            <div className="text-zinc-600 py-8 text-center">Loading...</div>
          ) : codes.length === 0 ? (
            <div className="text-zinc-600 py-8 text-center">No activation codes yet.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-100 text-left">
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Code</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Source</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Note</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Status</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Expires</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Assigned to</th>
                  <th className="py-3 px-4 text-sm font-semibold text-zinc-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code) => (
                  <tr key={code.id} className="border-b border-zinc-50 last:border-0">
                    <td className="py-3 px-4 font-mono text-sm">{code.code}</td>
                    <td className="py-3 px-4">
                      <SourceBadge source={code.source} />
                    </td>
                    <td className="py-3 px-4 text-sm text-zinc-600">{code.note || '—'}</td>
                    <td className="py-3 px-4">
                      <StatusBadge code={code} />
                    </td>
                    <td className="py-3 px-4 text-sm text-zinc-600">
                      {new Date(code.expires_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-zinc-600">
                      {code.liftsync_app_users?.email || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleCopy(code.code)}
                          title="Copy code"
                          className="text-zinc-400 hover:text-zinc-700"
                        >
                          <FaCopy />
                        </button>
                        {code.status === 'active' && (
                          <button
                            onClick={() => handleRevoke(code.id)}
                            title="Revoke"
                            className="text-zinc-400 hover:text-red-600"
                          >
                            <FaBan />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </AdminCard>
      </div>
    </div>
  )
}
