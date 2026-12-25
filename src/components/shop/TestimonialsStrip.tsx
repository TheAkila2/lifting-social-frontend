'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import Link from 'next/link'
import api from '@/lib/api'

interface Review {
  id: string
  rating: number
  title: string
  comment: string
  created_at: string
  users?: { full_name?: string; email?: string }
  product?: { id: string; name: string; image?: string } | null
}

export default function TestimonialsStrip() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    api
      .get('/reviews/top?limit=8')
      .then((res) => {
        if (mounted) setReviews(res.data || [])
      })
      .catch((err) => console.error('Failed to load testimonials', err))
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  if (loading || reviews.length === 0) return null

  return (
    <section className="bg-zinc-50 py-12 sm:py-16 lg:py-20 border-t border-zinc-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-zinc-900 mb-2">
            What Lifters Are Saying
          </h2>
          <p className="text-sm sm:text-base text-zinc-600">
            Real reviews from the Lifting Social community
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {reviews.slice(0, 4).map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="bg-white rounded-[16px] border border-zinc-200/80 shadow-soft p-5 flex flex-col"
            >
              <div className="flex items-center gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < review.rating ? 'fill-amber-400 text-amber-400' : 'fill-zinc-200 text-zinc-200'}
                  />
                ))}
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed line-clamp-4 flex-grow mb-4">
                &ldquo;{review.comment}&rdquo;
              </p>
              <div className="pt-3 border-t border-zinc-100">
                <p className="text-sm font-semibold text-zinc-900">
                  {review.users?.full_name || 'Verified Buyer'}
                </p>
                {review.product && (
                  <Link
                    href={`/shop/product/${review.product.id}`}
                    className="text-xs text-zinc-500 hover:text-brand-accent transition-colors line-clamp-1"
                  >
                    {review.product.name}
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
