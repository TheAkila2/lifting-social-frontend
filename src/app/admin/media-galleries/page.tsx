'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Plus, Trash2, Loader2, ArrowUp, ArrowDown, ExternalLink, Pencil, Image as ImageIcon } from 'lucide-react'
import api from '@/lib/api'

interface Caption {
  id?: string
  caption: string
  sub_content: string
}

interface Gallery {
  id: string
  title: string
  link: string
  is_active: boolean
  order_number: number
  cover_image_url: string | null
  captions: Caption[]
}

const emptyForm = {
  title: '',
  link: '',
  is_active: true,
  cover_image_url: null as string | null,
  captions: [{ caption: '', sub_content: '' }] as Caption[],
}

export default function AdminMediaGalleriesPage() {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [galleries, setGalleries] = useState<Gallery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [coverUploading, setCoverUploading] = useState(false)

  useEffect(() => {
    const userData = sessionStorage.getItem('userData') || localStorage.getItem('userData')
    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken')
    if (!userData || !token) {
      router.push('/login?redirect=/admin/media-galleries')
      return
    }
    try {
      if (JSON.parse(userData).role !== 'admin') {
        router.push('/')
        return
      }
      setAuthChecked(true)
    } catch {
      router.push('/login?redirect=/admin/media-galleries')
    }
  }, [router])

  const fetchGalleries = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get('/admin/media-galleries')
      setGalleries(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load galleries')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (authChecked) fetchGalleries()
  }, [authChecked, fetchGalleries])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFormOpen(true)
  }

  const openEdit = (gallery: Gallery) => {
    setEditingId(gallery.id)
    setForm({
      title: gallery.title,
      link: gallery.link,
      is_active: gallery.is_active,
      cover_image_url: gallery.cover_image_url,
      captions: gallery.captions.length > 0 ? gallery.captions.map((c) => ({ caption: c.caption, sub_content: c.sub_content || '' })) : [{ caption: '', sub_content: '' }],
    })
    setFormOpen(true)
  }

  const handleCoverUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, GIF, WebP)')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB')
      return
    }
    try {
      setCoverUploading(true)
      setError('')
      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', 'Other')
      formData.append('title', `${form.title || 'Gallery'} cover`)
      const res = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setForm((prev) => ({ ...prev, cover_image_url: res.data.url }))
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Cover upload failed')
    } finally {
      setCoverUploading(false)
    }
  }

  const updateCaption = (index: number, field: 'caption' | 'sub_content', value: string) => {
    setForm((prev) => ({
      ...prev,
      captions: prev.captions.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    }))
  }

  const addCaptionRow = () => {
    setForm((prev) => ({ ...prev, captions: [...prev.captions, { caption: '', sub_content: '' }] }))
  }

  const removeCaptionRow = (index: number) => {
    setForm((prev) => ({ ...prev, captions: prev.captions.filter((_, i) => i !== index) }))
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.link.trim()) {
      setError('Title and link are required')
      return
    }
    try {
      setSubmitting(true)
      setError('')
      const payload = {
        title: form.title,
        link: form.link,
        is_active: form.is_active,
        cover_image_url: form.cover_image_url,
        captions: form.captions.filter((c) => c.caption.trim()),
      }
      if (editingId) {
        await api.put(`/admin/media-galleries/${editingId}`, payload)
      } else {
        await api.post('/admin/media-galleries', payload)
      }
      setFormOpen(false)
      await fetchGalleries()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Save failed')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteGallery = async (id: string) => {
    if (!confirm('Delete this gallery and all its captions? This cannot be undone.')) return
    try {
      setSavingId(id)
      await api.delete(`/admin/media-galleries/${id}`)
      await fetchGalleries()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Delete failed')
    } finally {
      setSavingId(null)
    }
  }

  const toggleActive = async (gallery: Gallery) => {
    try {
      setSavingId(gallery.id)
      await api.put(`/admin/media-galleries/${gallery.id}`, { is_active: !gallery.is_active })
      await fetchGalleries()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Update failed')
    } finally {
      setSavingId(null)
    }
  }

  const move = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= galleries.length) return
    const a = galleries[index]
    const b = galleries[targetIndex]
    try {
      setSavingId(a.id)
      await api.post('/admin/media-galleries/reorder', {
        galleries: [
          { id: a.id, order_number: b.order_number },
          { id: b.id, order_number: a.order_number },
        ],
      })
      await fetchGalleries()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Reorder failed')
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
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-900">Media Galleries</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Manage the gallery nav shown on the Media page — each gallery links out to an album with its own captions.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Gallery
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 text-sm">Dismiss</button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden">
          {loading ? (
            <div className="text-center py-10">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-400" />
            </div>
          ) : galleries.length === 0 ? (
            <p className="text-center text-sm text-zinc-400 py-10">No galleries yet. Add one to populate the Media page nav.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {galleries.map((gallery, index) => {
                const isSaving = savingId === gallery.id
                return (
                  <li key={gallery.id} className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col gap-1 pt-1 shrink-0">
                        <button
                          onClick={() => move(index, -1)}
                          disabled={index === 0 || isSaving}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-700 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => move(index, 1)}
                          disabled={index === galleries.length - 1 || isSaving}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-700 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="relative w-20 aspect-video shrink-0 rounded-lg overflow-hidden bg-zinc-100">
                        {gallery.cover_image_url ? (
                          <Image src={gallery.cover_image_url} alt="" fill className="object-cover" sizes="80px" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-zinc-900">{gallery.title}</h3>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${gallery.is_active ? 'bg-green-50 text-green-700' : 'bg-zinc-100 text-zinc-500'}`}>
                            {gallery.is_active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <a
                          href={gallery.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 mt-1 break-all"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          {gallery.link}
                        </a>

                        {gallery.captions.length > 0 && (
                          <ul className="mt-3 space-y-1.5">
                            {gallery.captions.map((c, i) => (
                              <li key={c.id || i} className="text-sm">
                                <span className="font-medium text-zinc-700">{c.caption}</span>
                                {c.sub_content && <span className="text-zinc-400"> — {c.sub_content}</span>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => toggleActive(gallery)}
                          disabled={isSaving}
                          title={gallery.is_active ? 'Hide from nav' : 'Show in nav'}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 hover:bg-zinc-100"
                        >
                          {gallery.is_active ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => openEdit(gallery)}
                          disabled={isSaving}
                          title="Edit"
                          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteGallery(gallery.id)}
                          disabled={isSaving}
                          title="Delete"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Create / edit modal */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-lg font-bold text-zinc-900 mb-4">
              {editingId ? 'Edit Gallery' : 'New Gallery'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">
                  Cover Photo <span className="text-zinc-400 normal-case font-normal">(YouTube thumbnail ratio, 16:9)</span>
                </label>
                <div className="relative aspect-video rounded-lg overflow-hidden bg-zinc-100 mb-2">
                  {form.cover_image_url ? (
                    <Image src={form.cover_image_url} alt="Cover" fill className="object-cover" sizes="400px" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  {coverUploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  disabled={coverUploading}
                  onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
                  className="hidden"
                  id="gallery-cover-upload"
                />
                <label
                  htmlFor="gallery-cover-upload"
                  className="block text-center py-2 text-sm font-semibold text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors"
                >
                  {form.cover_image_url ? 'Replace cover' : 'Upload cover'}
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">
                  Title <span className="text-zinc-400 normal-case font-normal">(shown in the nav tab)</span>
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Nationals 2026"
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">
                  Gallery Link <span className="text-zinc-400 normal-case font-normal">(external album URL)</span>
                </label>
                <input
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="https://photos.app.goo.gl/..."
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">Captions</label>
                  <button
                    onClick={addCaptionRow}
                    className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add caption
                  </button>
                </div>
                <div className="space-y-3">
                  {form.captions.map((c, i) => (
                    <div key={i} className="p-3 border border-zinc-200 rounded-lg space-y-2 relative">
                      {form.captions.length > 1 && (
                        <button
                          onClick={() => removeCaptionRow(i)}
                          className="absolute top-2 right-2 text-zinc-300 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <input
                        value={c.caption}
                        onChange={(e) => updateCaption(i, 'caption', e.target.value)}
                        placeholder="Caption (e.g. Day 1 — Opening Ceremony)"
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 pr-6"
                      />
                      <textarea
                        value={c.sub_content}
                        onChange={(e) => updateCaption(i, 'sub_content', e.target.value)}
                        placeholder="Sub content (optional description)"
                        rows={2}
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4"
                />
                Show in Media page nav
              </label>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setFormOpen(false)}
                className="flex-1 px-4 py-2.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 disabled:opacity-50 font-medium"
              >
                {submitting ? 'Saving…' : editingId ? 'Save Changes' : 'Create Gallery'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
