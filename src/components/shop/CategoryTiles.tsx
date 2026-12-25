'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import api from '@/lib/api'

// Four equal-weight tiles so the shop homepage doesn't read as a single
// category's store just because that category happens to have more stock
// or more active deals at any given moment.
const TILES = [
  { name: 'Apparel', href: '/shop/apparel', category: 'apparel' as const },
  { name: 'Accessories', href: '/shop/accessories', category: 'accessories' as const },
  { name: 'Supplements', href: '/shop/supplements', category: 'supplements' as const },
  { name: 'New Arrivals', href: '/shop#new-arrivals', category: 'new' as const },
]

export default function CategoryTiles() {
  const [images, setImages] = useState<Record<string, string | undefined>>({})

  useEffect(() => {
    let mounted = true
    api
      .get(`/products?t=${Date.now()}`)
      .then((res) => {
        if (!mounted) return
        const products: any[] = res.data || []

        const imageFor = (category: string) => {
          if (category === 'apparel') {
            return products.find((p) => ['men', 'women'].includes(p.category?.toLowerCase()) && p.image)?.image
          }
          return products.find((p) => p.category?.toLowerCase() === category && p.image)?.image
        }

        const newest = [...products]
          .filter((p) => p.image)
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())[0]

        setImages({
          apparel: imageFor('apparel'),
          accessories: imageFor('accessories'),
          supplements: imageFor('supplements'),
          new: newest?.image,
        })
      })
      .catch((err) => console.error('Failed to load category tile images', err))
    return () => {
      mounted = false
    }
  }, [])

  return (
    <section className="py-10 sm:py-14 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {TILES.map((tile, index) => (
            <motion.div
              key={tile.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
            >
              <Link
                href={tile.href}
                className="group relative block aspect-[4/5] sm:aspect-square rounded-[16px] overflow-hidden bg-zinc-900"
              >
                {images[tile.category] ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                    style={{ backgroundImage: `url(${images[tile.category]})` }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                  <span className="font-display font-bold text-white text-sm sm:text-xl">
                    {tile.name}
                  </span>
                  <span className="block text-white/70 text-[10px] sm:text-xs mt-0.5 group-hover:text-white transition-colors">
                    Shop now →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
