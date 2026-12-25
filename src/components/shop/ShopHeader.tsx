'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import api from '@/lib/api'

export default function ShopHeader() {
  const [bgImage, setBgImage] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    // Reuse the same hero-carousel images the main homepage uses, so the
    // shop/store hero isn't just flat text on a solid background. Falls
    // back to a featured product's image, then to no image at all (plain
    // gradient) if neither is available.
    api
      .get('/hero-carousel', { headers: { 'X-Suppress-Global-Error': '1' } })
      .then((res) => {
        const slides = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []
        const first = slides.find((s: any) => s.image_url)?.image_url
        if (first && mounted) {
          setBgImage(first)
          return
        }
        return api.get(`/products?t=${Date.now()}`, { headers: { 'X-Suppress-Global-Error': '1' } }).then((pRes) => {
          const products = Array.isArray(pRes.data) ? pRes.data : []
          const featured = products.find((p: any) => p.featured && p.image)?.image || products.find((p: any) => p.image)?.image
          if (featured && mounted) setBgImage(featured)
        })
      })
      .catch(() => {})

    return () => {
      mounted = false
    }
  }, [])

  return (
    <section className="relative bg-zinc-950 py-16 sm:py-24 md:py-28 overflow-hidden">
      {bgImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(${bgImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/40" />
        </>
      )}
      <div className="relative container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white mb-4 tracking-tight">
            Premium Gear for Champions
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-zinc-300 px-4 mb-8">
            Shop premium apparel, supplements, and equipment built for Sri Lankan weightlifters
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop/apparel"
              className="inline-flex items-center justify-center gap-2 bg-white text-zinc-900 font-semibold text-sm px-6 py-3 rounded-[10px] hover:bg-zinc-100 transition-colors w-full sm:w-auto"
            >
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#new-arrivals"
              className="inline-flex items-center justify-center gap-2 bg-white/10 text-white font-semibold text-sm px-6 py-3 rounded-[10px] border border-white/20 hover:bg-white/20 transition-colors w-full sm:w-auto backdrop-blur-sm"
            >
              New Arrivals
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
