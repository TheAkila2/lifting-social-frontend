'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Camera, Video, Image as ImageIcon, Trash2, Pencil, X, Loader2 } from 'lucide-react'
import Image from 'next/image'
import api from '@/lib/api'

type UploadSection = 'photography' | 'events'
type CoverKey = 'photography_cover_url' | 'events_cover_url'

interface GalleryImage {
  id: number
  image_url: string
  category: string
  title: string
  alt_text: string
  created_at: string
}

interface MediaPageSettings {
  photography_cover_url: string | null
  events_cover_url: string | null
}

export default function GalleryManagementPage() {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [uploadingSection, setUploadingSection] = useState<UploadSection | null>(null)
  const [errors, setErrors] = useState<Record<UploadSection, string>>({
    photography: '',
    events: '',
  })
  const [dragActiveSection, setDragActiveSection] = useState<UploadSection | null>(null)
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)

  const [coverSettings, setCoverSettings] = useState<MediaPageSettings>({ photography_cover_url: null, events_cover_url: null })
  const [coverUploading, setCoverUploading] = useState<CoverKey | null>(null)
  const [coverError, setCoverError] = useState('')

  useEffect(() => {
    const userData = sessionStorage.getItem('userData') || localStorage.getItem('userData')
    const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken')
    if (!userData || !token) {
      router.push('/login?redirect=/admin/gallery')
      return
    }
    try {
      if (JSON.parse(userData).role !== 'admin') {
        router.push('/')
        return
      }
      setAuthChecked(true)
    } catch {
      router.push('/login?redirect=/admin/gallery')
    }
  }, [router])

  useEffect(() => {
    if (!authChecked) return
    fetchGalleryImages()
    fetchCoverSettings()
  }, [authChecked])

  const fetchGalleryImages = async () => {
    try {
      setLoading(true)
      const res = await api.get('/gallery')
      const images = Array.isArray(res.data) ? res.data : res.data?.data || []
      setGalleryImages(images)
    } catch (error) {
      console.error('Failed to fetch gallery images:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCoverSettings = async () => {
    try {
      const res = await api.get('/media-page-settings')
      setCoverSettings(res.data)
    } catch (error) {
      console.error('Failed to fetch media page settings:', error)
    }
  }

  const handleCoverUpload = async (file: File, key: CoverKey) => {
    if (!file.type.startsWith('image/')) {
      setCoverError('Please upload an image file (PNG, JPG, GIF, WebP)')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setCoverError('File size must be less than 10MB')
      return
    }

    try {
      setCoverError('')
      setCoverUploading(key)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', 'Other')
      formData.append('title', key === 'photography_cover_url' ? 'Photography Card Cover' : 'Live Events Card Cover')

      const uploadRes = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      await api.put('/admin/media-page-settings', { [key]: uploadRes.data.url })
      await fetchCoverSettings()
    } catch (err: any) {
      setCoverError(err?.response?.data?.message || 'Failed to upload cover photo')
    } finally {
      setCoverUploading(null)
    }
  }

  const handleFileUpload = async (file: File, section: UploadSection) => {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrors({ ...errors, [section]: 'Please upload an image file (PNG, JPG, GIF, WebP)' })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors({ ...errors, [section]: 'File size must be less than 10MB' })
      return
    }

    let category = 'Other'
    if (section === 'photography') category = 'Competition'
    if (section === 'events') category = 'Events'

    try {
      setErrors({ ...errors, [section]: '' })
      setUploadingSection(section)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', category)
      formData.append('title', file.name.replace(/\.[^/.]+$/, ''))
      formData.append('alt_text', `${category} image - ${file.name}`)

      await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      await fetchGalleryImages()
    } catch (err: any) {
      setErrors({ ...errors, [section]: err?.response?.data?.message || 'Failed to upload image' })
    } finally {
      setUploadingSection(null)
    }
  }

  const handleUpdateImage = async (id: number, updates: Partial<GalleryImage>) => {
    try {
      await api.put(`/gallery/${id}`, updates)
      await fetchGalleryImages()
      setEditingImage(null)
    } catch (error) {
      console.error('Failed to update image:', error)
    }
  }

  const handleDeleteImage = async (id: number) => {
    try {
      await api.delete(`/gallery/${id}`)
      await fetchGalleryImages()
      setDeleteConfirm(null)
    } catch (error) {
      console.error('Failed to delete image:', error)
    }
  }

  const handleDrag = (e: React.DragEvent, section: UploadSection) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActiveSection(section)
    } else if (e.type === 'dragleave') {
      setDragActiveSection(null)
    }
  }

  const handleDrop = (e: React.DragEvent, section: UploadSection) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActiveSection(null)
    const files = e.dataTransfer.files
    if (files && files[0]) handleFileUpload(files[0], section)
  }

  const getSectionImages = (section: UploadSection) => {
    const categoryMap: Record<UploadSection, string> = {
      photography: 'Competition',
      events: 'Events',
    }
    const targetCategory = categoryMap[section]
    return galleryImages.filter((img) => img.category?.trim() === targetCategory)
  }

  const CoverTile = ({ coverKey, label }: { coverKey: CoverKey; label: string }) => {
    const url = coverSettings[coverKey]
    const isUploading = coverUploading === coverKey

    return (
      <div className="bg-white rounded-2xl border border-zinc-100 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-3">{label}</p>
        <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 mb-3">
          {url ? (
            <Image src={url} alt={label} fill className="object-cover" sizes="400px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
              <ImageIcon className="w-8 h-8" />
            </div>
          )}
          {isUploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            </div>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          disabled={isUploading}
          onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0], coverKey)}
          className="hidden"
          id={`cover-${coverKey}`}
        />
        <label
          htmlFor={`cover-${coverKey}`}
          className="block text-center py-2 text-sm font-semibold text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors"
        >
          {url ? 'Replace cover' : 'Upload cover'}
        </label>
      </div>
    )
  }

  const UploadCard = ({
    section,
    title,
    description,
    icon: Icon,
  }: {
    section: UploadSection
    title: string
    description: string
    icon: any
  }) => {
    const isUploading = uploadingSection === section
    const isDragActive = dragActiveSection === section
    const error = errors[section]
    const sectionImages = getSectionImages(section)

    return (
      <div className="bg-white rounded-2xl border border-zinc-100 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-zinc-700" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-zinc-900">{title}</h3>
            <p className="text-xs text-zinc-500">{description}</p>
          </div>
          <span className="text-xs font-semibold text-zinc-400 shrink-0">
            {sectionImages.length} {sectionImages.length === 1 ? 'image' : 'images'}
          </span>
        </div>

        <div
          onDragEnter={(e) => handleDrag(e, section)}
          onDragLeave={(e) => handleDrag(e, section)}
          onDragOver={(e) => handleDrag(e, section)}
          onDrop={(e) => handleDrop(e, section)}
          className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
            isDragActive ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 hover:border-zinc-300'
          }`}
        >
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], section)}
            disabled={isUploading}
            className="hidden"
            id={`upload-${section}`}
          />
          <label htmlFor={`upload-${section}`} className="block cursor-pointer">
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
                <span className="text-sm font-medium text-zinc-600">Uploading…</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <Upload className="w-6 h-6 text-zinc-400" />
                <span className="text-sm font-medium text-zinc-700">Drop image here or click to select</span>
              </div>
            )}
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {sectionImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mt-4">
            {sectionImages.map((image) => (
              <div key={image.id} className="group relative rounded-lg overflow-hidden border border-zinc-100">
                <div className="relative aspect-video bg-zinc-100">
                  <Image src={image.image_url} alt={image.alt_text} fill className="object-cover" sizes="200px" />
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-zinc-900 truncate">{image.title}</p>
                  <div className="flex gap-1 mt-1.5">
                    <button
                      onClick={() => setEditingImage(image)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 rounded"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(image.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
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
          <h1 className="font-display text-2xl font-bold text-zinc-900">Gallery Management</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Upload images for the Media page and manage the card cover photos.
          </p>
        </header>

        {/* Card cover photos */}
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">
            Media Page Card Covers
          </h2>
          {coverError && <p className="text-sm text-red-600 mb-3">{coverError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CoverTile coverKey="photography_cover_url" label="Sports Photography card" />
            <CoverTile coverKey="events_cover_url" label="Live Events card" />
          </div>
        </section>

        {/* Upload sections */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          <UploadCard section="photography" title="Sports Photography" description="Competition category images" icon={Camera} />
          <UploadCard section="events" title="Live Events" description="Events category images" icon={Video} />
        </section>

        {loading && (
          <p className="text-center text-sm text-zinc-400">Loading gallery images…</p>
        )}
      </div>

      {/* Edit Modal */}
      {editingImage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-zinc-900">Edit Image</h3>
              <button onClick={() => setEditingImage(null)} className="p-1.5 hover:bg-zinc-100 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                handleUpdateImage(editingImage.id, {
                  title: formData.get('title') as string,
                  alt_text: formData.get('alt_text') as string,
                  category: formData.get('category') as string,
                })
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Title</label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingImage.title}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Alt Text</label>
                  <input
                    type="text"
                    name="alt_text"
                    defaultValue={editingImage.alt_text}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-1.5">Category</label>
                  <select
                    name="category"
                    defaultValue={editingImage.category}
                    className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  >
                    <option value="Competition">Competition</option>
                    <option value="Training">Training</option>
                    <option value="Moments">Moments</option>
                    <option value="Events">Events</option>
                    <option value="Team">Team</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingImage(null)}
                  className="flex-1 px-4 py-2.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 text-sm bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <h3 className="font-display text-lg font-bold text-zinc-900 mb-2">Delete Image?</h3>
            <p className="text-sm text-zinc-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteImage(deleteConfirm)}
                className="flex-1 px-4 py-2.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
