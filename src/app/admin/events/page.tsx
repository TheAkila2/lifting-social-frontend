'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { FaPlus, FaEdit, FaTrash, FaStar, FaCalendar, FaMapMarkerAlt, FaUsers, FaUpload, FaTimes, FaImage } from 'react-icons/fa'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminCard from '@/components/admin/AdminCard'

interface Event {
  id: string
  title: string
  slug: string
  description: string
  eventType: 'competition' | 'meet' | 'training' | 'seminar' | 'news' | 'announcement'
  location: string
  venue?: string
  startDate: string
  endDate?: string
  registrationDeadline?: string
  registrationLink?: string
  coverImage?: string
  organizer: string
  contactEmail?: string
  contactPhone?: string
  isFeatured: boolean
  isPublished: boolean
  maxParticipants?: number
  currentParticipants?: number
  entryFee?: number
  categories?: string[]
  rules?: string
  schedule?: string
}

export default function AdminEventsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'competition' as Event['eventType'],
    location: '',
    venue: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    registrationLink: '',
    coverImage: '',
    organizer: '',
    contactEmail: '',
    contactPhone: '',
    isFeatured: false,
    isPublished: true,
    maxParticipants: '',
    entryFee: '',
    categories: '',
    rules: '',
    schedule: '',
  })

  useEffect(() => {
    if (user === null) {
      router.push('/login?redirect=/admin/events')
    } else if (user && user.role !== 'admin') {
      alert('Access denied. Admin privileges required.')
      router.push('/')
    } else if (user) {
      loadEvents()
    }
  }, [user, router])

  const loadEvents = async () => {
    try {
      const res = await api.get('/events')
      setEvents(res.data)
      setLoading(false)
    } catch (err) {
      console.error('Failed to load events', err)
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)
      
      const response = await api.post('/uploads', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      if (response.data.url) {
        setFormData({ ...formData, coverImage: response.data.url })
        alert('Image uploaded successfully!')
      }
    } catch (err: any) {
      console.error('Upload failed:', err)
      alert(err.response?.data?.message || 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        title: formData.title,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: formData.description,
        eventType: formData.eventType,
        location: formData.location,
        venue: formData.venue || undefined,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        registrationDeadline: formData.registrationDeadline || undefined,
        registrationLink: formData.registrationLink || undefined,
        coverImage: formData.coverImage || undefined,
        organizer: formData.organizer,
        contactEmail: formData.contactEmail || undefined,
        contactPhone: formData.contactPhone || undefined,
        isFeatured: formData.isFeatured,
        isPublished: formData.isPublished,
        maxParticipants: formData.maxParticipants ? Number(formData.maxParticipants) : undefined,
        entryFee: formData.entryFee ? Number(formData.entryFee) : undefined,
        categories: formData.categories ? formData.categories.split(',').map(c => c.trim()).filter(c => c) : undefined,
        rules: formData.rules || undefined,
        schedule: formData.schedule || undefined,
      }

      if (editingEvent) {
        await api.put(`/events/${editingEvent.id}`, payload)
      } else {
        await api.post('/events', payload)
      }

      setShowForm(false)
      setEditingEvent(null)
      resetForm()
      loadEvents()
      alert(editingEvent ? 'Event updated successfully!' : 'Event created successfully!')
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save event')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return
    try {
      await api.delete(`/events/${id}`)
      loadEvents()
      alert('Event deleted successfully!')
    } catch (err) {
      alert('Failed to delete event')
    }
  }

  const handleEdit = (event: Event) => {
    setEditingEvent(event)
    setFormData({
      title: event.title,
      description: event.description,
      eventType: event.eventType,
      location: event.location,
      venue: event.venue || '',
      startDate: event.startDate.split('T')[0],
      endDate: event.endDate ? event.endDate.split('T')[0] : '',
      registrationDeadline: event.registrationDeadline ? event.registrationDeadline.split('T')[0] : '',
      registrationLink: event.registrationLink || '',
      coverImage: event.coverImage || '',
      organizer: event.organizer,
      contactEmail: event.contactEmail || '',
      contactPhone: event.contactPhone || '',
      isFeatured: event.isFeatured,
      isPublished: event.isPublished,
      maxParticipants: event.maxParticipants?.toString() || '',
      entryFee: event.entryFee?.toString() || '',
      categories: event.categories?.join(', ') || '',
      rules: event.rules || '',
      schedule: event.schedule || '',
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      eventType: 'competition',
      location: '',
      venue: '',
      startDate: '',
      endDate: '',
      registrationDeadline: '',
      registrationLink: '',
      coverImage: '',
      organizer: '',
      contactEmail: '',
      contactPhone: '',
      isFeatured: false,
      isPublished: true,
      maxParticipants: '',
      entryFee: '',
      categories: '',
      rules: '',
      schedule: '',
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-zinc-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50 pt-6 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <AdminPageHeader
          title="Manage Events"
          subtitle="Create and manage meets, competitions, and announcements"
          actions={
            <button
              onClick={() => {
                setShowForm(!showForm)
                setEditingEvent(null)
                resetForm()
              }}
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm px-4 py-2.5 rounded-[10px] transition-colors"
            >
              <FaPlus className="text-xs" />
              <span>Add Event</span>
            </button>
          }
        />

        {/* Form */}
        {showForm && (
          <AdminCard className="mb-6">
            <h2 className="text-2xl font-bold mb-6">
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">Event Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Event Type *</label>
                  <select
                    name="eventType"
                    value={formData.eventType}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="competition">Competition</option>
                    <option value="meet">Meet</option>
                    <option value="training">Training Camp</option>
                    <option value="seminar">Seminar/Workshop</option>
                    <option value="news">News</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Organizer *</label>
                  <input
                    type="text"
                    name="organizer"
                    value={formData.organizer}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., Sri Lanka Weightlifting Federation"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location *</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., Colombo, Sri Lanka"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Venue</label>
                  <input
                    type="text"
                    name="venue"
                    value={formData.venue}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., Sugathadasa Indoor Stadium"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="input-field"
                  rows={4}
                  required
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Registration Deadline</label>
                  <input
                    type="date"
                    name="registrationDeadline"
                    value={formData.registrationDeadline}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Registration & Fees */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Registration Link</label>
                  <input
                    type="url"
                    name="registrationLink"
                    value={formData.registrationLink}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Max Participants</label>
                  <input
                    type="number"
                    name="maxParticipants"
                    value={formData.maxParticipants}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Entry Fee (LKR)</label>
                  <input
                    type="number"
                    name="entryFee"
                    value={formData.entryFee}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Contact Email</label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Contact Phone</label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Cover Image Upload */}
              <div className="space-y-4">
                <label className="block text-sm font-medium">Cover Image</label>
                
                {/* Upload Button */}
                <input
                  type="file"
                  id="event-image-upload"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <label
                  htmlFor="event-image-upload"
                  className={`btn-outline flex items-center justify-center space-x-2 cursor-pointer w-full ${
                    uploading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-brand-accent border-t-transparent" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <FaUpload />
                      <span>Upload Cover Image</span>
                    </>
                  )}
                </label>

                {/* Image Preview */}
                {formData.coverImage && (
                  <div className="relative group">
                    <div className="aspect-video rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200">
                      <img
                        src={formData.coverImage}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, coverImage: '' })}
                      className="absolute top-2 right-2 bg-blue-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}

                {/* Or use URL */}
                <div>
                  <label className="block text-sm text-zinc-600 mb-2">Or paste image URL</label>
                  <input
                    type="text"
                    name="coverImage"
                    value={formData.coverImage}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-sm font-medium mb-2">Categories (comma separated)</label>
                <input
                  type="text"
                  name="categories"
                  value={formData.categories}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Men 73kg, Women 64kg, Youth"
                />
              </div>

              {/* Schedule */}
              <div>
                <label className="block text-sm font-medium mb-2">Schedule</label>
                <textarea
                  name="schedule"
                  value={formData.schedule}
                  onChange={handleInputChange}
                  className="input-field"
                  rows={3}
                  placeholder="e.g., Day 1: Women categories | Day 2: Men categories"
                />
              </div>

              {/* Rules */}
              <div>
                <label className="block text-sm font-medium mb-2">Rules</label>
                <textarea
                  name="rules"
                  value={formData.rules}
                  onChange={handleInputChange}
                  className="input-field"
                  rows={3}
                  placeholder="e.g., IWF rules apply. Medical certificates required."
                />
              </div>

              {/* Checkboxes */}
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-medium">Featured Event</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="isPublished"
                    checked={formData.isPublished}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-medium">Published</span>
                </label>
              </div>

              {/* Form Actions */}
              <div className="flex space-x-4">
                <button type="submit" className="btn-primary">
                  {editingEvent ? 'Update Event' : 'Create Event'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingEvent(null)
                    resetForm()
                  }}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </AdminCard>
        )}

        {/* Events List */}
        <div>
          <h2 className="text-xl font-display font-semibold text-zinc-900 mb-5">All Events ({events.length})</h2>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-zinc-600">Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-zinc-600 mb-4">No events found</p>
              <button
                onClick={() => {
                  setShowForm(true)
                  resetForm()
                }}
                className="btn-primary"
              >
                Create First Event
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {events.map((event) => (
                <div key={event.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold">{event.title}</h3>
                        {event.isFeatured && (
                          <FaStar className="text-yellow-500" title="Featured" />
                        )}
                        {!event.isPublished && (
                          <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                          {event.eventType}
                        </span>
                        <span className="text-sm text-zinc-600">by {event.organizer}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(event)}
                        className="btn-outline p-2"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="btn-outline p-2 text-blue-500 hover:bg-blue-500/10"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  <p className="text-zinc-700 mb-4">{event.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <FaCalendar className="text-blue-600" />
                      <span>
                        {new Date(event.startDate).toLocaleDateString()}
                        {event.endDate && ` - ${new Date(event.endDate).toLocaleDateString()}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt className="text-blue-600" />
                      <span>{event.location}</span>
                    </div>
                    {event.maxParticipants && (
                      <div className="flex items-center gap-2">
                        <FaUsers className="text-blue-600" />
                        <span>
                          {event.currentParticipants || 0} / {event.maxParticipants} participants
                        </span>
                      </div>
                    )}
                  </div>

                  {event.registrationDeadline && (
                    <div className="mt-3 text-sm">
                      <span className="text-zinc-600">Registration Deadline: </span>
                      <span className="font-semibold">
                        {new Date(event.registrationDeadline).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
