'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Camera, Video, ExternalLink, Images } from 'lucide-react'

interface GalleryImage {
  id: string
  title: string
  image_url: string
  alt_text: string
  category: string
}

interface MediaGalleryCaption {
  id: string
  caption: string
  sub_content: string | null
}

interface MediaGallery {
  id: string
  title: string
  link: string
  cover_image_url: string | null
  captions: MediaGalleryCaption[]
}

interface ServiceCardProps {
  href: string
  eyebrow: string
  title: string
  description: string
  image: string | null
  icon: React.ReactNode
  delay?: number
}

export default function SportsMediaPage() {
  const [coverImages, setCoverImages] = useState<{
    photography: string | null
    events: string | null
  }>({ photography: null, events: null })

  const [galleries, setGalleries] = useState<MediaGallery[]>([])

  useEffect(() => {
    ;(async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL
      if (!apiUrl) return

      // Explicit covers set by admin take priority; fall back to an
      // auto-picked image from the tagged gallery collection.
      let photography: string | null = null
      let events: string | null = null

      try {
        const response = await fetch(`${apiUrl}/gallery?limit=100`)
        if (response.ok) {
          const json = await response.json()
          const images = json.data || json
          const list: GalleryImage[] = Array.isArray(images) ? images : []
          photography = list.find((img) => ['Competition', 'Training', 'Moments'].includes(img.category))?.image_url || null
          events = list.find((img) => img.category === 'Events')?.image_url || null
        }
      } catch (err) {
        console.warn('Sports media covers fetch failed', err)
      }

      try {
        const settingsResponse = await fetch(`${apiUrl}/media-page-settings`)
        if (settingsResponse.ok) {
          const settings = await settingsResponse.json()
          if (settings.photography_cover_url) photography = settings.photography_cover_url
          if (settings.events_cover_url) events = settings.events_cover_url
        }
      } catch (err) {
        console.warn('Media page settings fetch failed', err)
      }

      setCoverImages({ photography, events })
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL
        if (!apiUrl) return
        const response = await fetch(`${apiUrl}/media-galleries`)
        if (!response.ok) throw new Error('Failed to fetch')
        const list: MediaGallery[] = await response.json()
        setGalleries(Array.isArray(list) ? list : [])
      } catch (err) {
        console.warn('Media galleries fetch failed', err)
      }
    })()
  }, [])

  return (
    <main className="min-h-screen bg-white">
      {/* Hero — matches events / coaching dark header */}
      <section className="bg-zinc-950 py-8 sm:py-12 md:py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto text-center"
          >
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
              Booking Media Support
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-zinc-400">
              Professional photography and live event coverage built for weightlifting.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Service cards */}
      <section className="container mx-auto px-4 max-w-5xl py-10 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          <ServiceCard
            href="/sports-media/photography"
            eyebrow="Sports Photography"
            title="Capture the lift"
            description="High-impact photography of competitions, training and athlete portraits, delivered ready to publish."
            image={coverImages.photography}
            icon={<Camera className="w-14 h-14 text-white/40" />}
          />
          <ServiceCard
            href="/sports-media/live-events"
            eyebrow="Live Events"
            title="Stream every PR"
            description="Multi-camera live streaming, real-time graphics, and a polished highlight reel after the event."
            image={coverImages.events}
            icon={<Video className="w-14 h-14 text-white/40" />}
            delay={0.05}
          />
        </div>
      </section>

      {/* Galleries */}
      {galleries.length > 0 && (
        <section className="container mx-auto px-4 max-w-5xl pb-16 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">Galleries</h2>
            <p className="text-sm sm:text-base text-zinc-500 mt-2">
              Browse photo and video collections from past competitions and events.
            </p>
          </motion.div>

          {/* Gallery nav cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleries.map((gallery, index) => (
              <motion.div
                key={gallery.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-soft flex flex-col"
              >
                {/* Cover — YouTube thumbnail ratio (16:9) */}
                <div className="relative aspect-video bg-zinc-100">
                  {gallery.cover_image_url ? (
                    <Image
                      src={gallery.cover_image_url}
                      alt={gallery.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Images className="w-10 h-10 text-zinc-300" />
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-grow">
                  <h3 className="font-display text-lg font-bold text-zinc-900 mb-3">{gallery.title}</h3>

                  {gallery.captions.length > 0 && (
                    <ul className="space-y-3 mb-5 flex-grow">
                      {gallery.captions.map((c) => (
                        <li key={c.id} className="flex gap-2.5">
                          <Images className="w-4 h-4 mt-0.5 text-zinc-300 shrink-0" />
                          <div>
                            <p className="font-semibold text-sm text-zinc-900">{c.caption}</p>
                            {c.sub_content && (
                              <p className="text-sm text-zinc-500 mt-0.5 leading-relaxed">{c.sub_content}</p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <a
                    href={gallery.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-zinc-900 hover:text-brand-accent transition-colors mt-auto pt-4 border-t border-zinc-100"
                  >
                    Go to Album
                    <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

function ServiceCard({
  href,
  eyebrow,
  title,
  description,
  image,
  icon,
  delay = 0,
}: ServiceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      className="group h-full"
    >
      <Link
        href={href}
        className="bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-soft hover:shadow-card-hover transition-all duration-350 hover:-translate-y-1 h-full flex flex-col"
      >
        {/* Cover — YouTube thumbnail ratio (16:9) */}
        <div className="relative aspect-video bg-zinc-900 overflow-hidden">
          {image ? (
            <>
              <Image
                src={image}
                alt={title}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">{icon}</div>
          )}
          <span className="absolute top-4 left-4 px-3 py-1 rounded-badge bg-white/90 backdrop-blur text-xs font-bold uppercase tracking-wider text-zinc-900">
            {eyebrow}
          </span>
        </div>

        {/* Info */}
        <div className="p-5 sm:p-6 flex flex-col flex-grow">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 group-hover:text-brand-accent transition-colors leading-tight">
            {title}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            {description}
          </p>
          <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-zinc-900 group-hover:text-brand-accent transition-colors">
              Explore
            </span>
            <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-brand-accent group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
