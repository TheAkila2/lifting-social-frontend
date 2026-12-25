'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { RefreshCw, CheckCircle2, XCircle, Eye, EyeOff, Star, Trash2, Loader2 } from 'lucide-react'
import api from '@/lib/api'

interface FacebookStatus {
  configured: boolean
  pageId: string | null
  pageName: string | null
  tokenValid: boolean | null
  lastSyncAt: string | null
  lastSyncError: string | null
  lastSyncResult: { fetched: number; inserted: number; skipped: number; errors: string[] } | null
}

interface AdminArticle {
  id: string
  title: string
  content: string
  excerpt?: string
  cover_image?: string
  image?: string
  category?: string
  publication_status: 'pending' | 'published' | 'hidden'
  featured?: boolean
  facebook_published_at?: string
  original_url?: string
}

const TABS: { key: AdminArticle['publication_status']; label: string }[] = [
  { key: 'pending', label: 'Pending Approval' },
  { key: 'published', label: 'Published' },
  { key: 'hidden', label: 'Hidden' },
]

export default function AdminArticlesPage() {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [status, setStatus] = useState<FacebookStatus | null>(null)
  const [statusLoading, setStatusLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [syncMode, setSyncMode] = useState<'manual' | 'automatic'>('manual')

  const [tab, setTab] = useState<AdminArticle['publication_status']>('pending')
  const [articles, setArticles] = useState<AdminArticle[]>([])
  const [articlesLoading, setArticlesLoading] = useState(true)
  const [editing, setEditing] = useState<AdminArticle | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const userData = sessionStorage.getItem('userData') || localStorage.getItem('userData')
    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken')
    if (!userData || !token) {
      router.push('/login?redirect=/admin/articles')
      return
    }
    try {
      if (JSON.parse(userData).role !== 'admin') {
        router.push('/')
        return
      }
      setAuthChecked(true)
    } catch {
      router.push('/login?redirect=/admin/articles')
    }
  }, [router])

  const fetchStatus = useCallback(async () => {
    try {
      setStatusLoading(true)
      const res = await api.get('/admin/facebook/status')
      setStatus(res.data)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load connection status')
    } finally {
      setStatusLoading(false)
    }
  }, [])

  const fetchArticles = useCallback(async (status: AdminArticle['publication_status']) => {
    try {
      setArticlesLoading(true)
      const res = await api.get(`/admin/facebook/articles?status=${status}`)
      setArticles(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load articles')
    } finally {
      setArticlesLoading(false)
    }
  }, [])

  useEffect(() => {
    if (authChecked) fetchStatus()
  }, [authChecked, fetchStatus])

  useEffect(() => {
    if (authChecked) fetchArticles(tab)
  }, [authChecked, tab, fetchArticles])

  const handleSyncNow = async () => {
    try {
      setError('')
      setSyncing(true)
      await api.post('/admin/facebook/sync-now', { mode: syncMode })
      await fetchStatus()
      await fetchArticles(tab)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Sync failed')
    } finally {
      setSyncing(false)
    }
  }

  const updateArticle = async (id: string, updates: Partial<AdminArticle>) => {
    try {
      setSavingId(id)
      await api.patch(`/admin/facebook/articles/${id}`, updates)
      setEditing(null)
      await fetchArticles(tab)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Update failed')
    } finally {
      setSavingId(null)
    }
  }

  const deleteArticle = async (id: string) => {
    if (!confirm('Permanently delete this article? This cannot be undone.')) return
    try {
      setSavingId(id)
      await api.delete(`/admin/facebook/articles/${id}`)
      await fetchArticles(tab)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Delete failed')
    } finally {
      setSavingId(null)
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-500">Checking access…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50 pt-6 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-bold text-zinc-900">Facebook Integration</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Sync posts from the Lifting Social Facebook Page into the Articles section.
          </p>
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 text-sm">Dismiss</button>
          </div>
        )}

        {/* Connection status */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-6 mb-8">
          {statusLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
          ) : status?.configured ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${status.tokenValid ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-semibold text-zinc-900">
                    {status.tokenValid ? 'Connected' : 'Token invalid or expired'}
                  </span>
                </div>
                {status.pageName && <p className="text-sm text-zinc-500">Page: {status.pageName} ({status.pageId})</p>}
                <p className="text-xs text-zinc-400 mt-1">
                  Last sync: {status.lastSyncAt ? new Date(status.lastSyncAt).toLocaleString() : 'Never'}
                  {status.lastSyncError && <span className="text-red-500"> — {status.lastSyncError}</span>}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={syncMode}
                  onChange={(e) => setSyncMode(e.target.value as 'manual' | 'automatic')}
                  className="text-sm border border-zinc-200 rounded-lg px-3 py-2 focus:outline-none focus:border-zinc-900"
                >
                  <option value="manual">Manual Approval</option>
                  <option value="automatic">Automatic Publishing</option>
                </select>
                <button
                  onClick={handleSyncNow}
                  disabled={syncing}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Syncing…' : 'Sync Now'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-zinc-300" />
                <span className="font-semibold text-zinc-900">Not Connected</span>
              </div>
              <p className="text-sm text-zinc-500">
                Set META_APP_ID, META_APP_SECRET, FACEBOOK_PAGE_ID, FACEBOOK_PAGE_ACCESS_TOKEN, and
                FACEBOOK_WEBHOOK_VERIFY_TOKEN in the backend environment to connect a Page.
              </p>
            </div>
          )}
        </div>

        {/* Article queue */}
        <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden">
          <div className="flex border-b border-zinc-100">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                  tab === t.key ? 'text-zinc-900 bg-zinc-50' : 'text-zinc-400 hover:text-zinc-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {articlesLoading ? (
              <div className="text-center py-10">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-400" />
              </div>
            ) : articles.length === 0 ? (
              <p className="text-center text-sm text-zinc-400 py-10">No articles in this queue.</p>
            ) : (
              <ul className="space-y-3">
                {articles.map((article) => {
                  const isSaving = savingId === article.id
                  const image = article.cover_image || article.image
                  return (
                    <li key={article.id} className="flex items-start gap-3 p-3 border border-zinc-100 rounded-xl">
                      <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-zinc-100">
                        {image && <Image src={image} alt="" fill sizes="64px" className="object-cover" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-zinc-900 line-clamp-1">{article.title}</p>
                        <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5">{article.excerpt}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {article.publication_status !== 'published' && (
                          <button
                            onClick={() => updateArticle(article.id, { publication_status: 'published' })}
                            disabled={isSaving}
                            title="Publish"
                            className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {article.publication_status === 'published' && (
                          <button
                            onClick={() => updateArticle(article.id, { publication_status: 'hidden' })}
                            disabled={isSaving}
                            title="Unpublish"
                            className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                        )}
                        {article.publication_status === 'hidden' && (
                          <button
                            onClick={() => updateArticle(article.id, { publication_status: 'pending' })}
                            disabled={isSaving}
                            title="Move back to pending"
                            className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => updateArticle(article.id, { featured: !article.featured })}
                          disabled={isSaving}
                          title={article.featured ? 'Unfeature' : 'Feature'}
                          className={`p-2 rounded-lg hover:bg-zinc-100 ${article.featured ? 'text-amber-500' : 'text-zinc-400'}`}
                        >
                          <Star className="w-4 h-4" fill={article.featured ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          onClick={() => setEditing(article)}
                          disabled={isSaving}
                          title="Edit"
                          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        {article.publication_status === 'pending' && (
                          <button
                            onClick={() => updateArticle(article.id, { publication_status: 'hidden' })}
                            disabled={isSaving}
                            title="Reject"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteArticle(article.id)}
                          disabled={isSaving}
                          title="Delete"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-lg font-bold text-zinc-900 mb-4">Edit Article</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Title</label>
                <input
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Category</label>
                <input
                  value={editing.category || ''}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Content</label>
                <textarea
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  rows={8}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setEditing(null)}
                className="flex-1 px-4 py-2.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => updateArticle(editing.id, { title: editing.title, category: editing.category, content: editing.content })}
                disabled={savingId === editing.id}
                className="flex-1 px-4 py-2.5 text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 disabled:opacity-50 font-medium"
              >
                {savingId === editing.id ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
