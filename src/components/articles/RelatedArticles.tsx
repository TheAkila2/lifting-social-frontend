'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Newspaper } from 'lucide-react'
import api from '@/lib/api'

interface Article {
  id: string
  title: string
  slug: string
  excerpt?: string
  cover_image?: string
  image?: string
  category?: string
  published_at: string
}

interface RelatedArticlesProps {
  slug: string
  limit?: number
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function RelatedArticles({ slug, limit = 4 }: RelatedArticlesProps) {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .get(`/articles/${slug}/related?limit=${limit}`, { headers: { 'X-Suppress-Global-Error': '1' } })
      .then((res) => {
        if (active) setArticles(Array.isArray(res.data) ? res.data : [])
      })
      .catch(() => {
        if (active) setArticles([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, limit])

  if (loading || articles.length === 0) return null

  return (
    <section className="py-12 border-t border-zinc-100">
      <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 mb-8">
        Related Articles
      </h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {articles.map((article, index) => {
          const image = article.cover_image || article.image
          return (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Link
                href={`/articles/${article.slug}`}
                className="group block bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-soft hover:border-zinc-200 transition-colors h-full"
              >
                <div className="relative aspect-square bg-zinc-100 overflow-hidden">
                  {image ? (
                    <Image
                      src={image}
                      alt={article.title}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
                      <Newspaper className="w-6 h-6 text-zinc-600" />
                    </div>
                  )}
                </div>
                <div className="p-2.5 sm:p-4">
                  <h3 className="font-display font-semibold text-xs sm:text-sm text-zinc-900 line-clamp-2 mb-1 group-hover:text-brand-accent transition-colors">
                    {article.title}
                  </h3>
                  {article.excerpt && (
                    <p className="text-[10px] sm:text-xs text-zinc-500 line-clamp-1 sm:line-clamp-2 mb-1 sm:mb-1.5">{article.excerpt}</p>
                  )}
                  <span className="text-[10px] sm:text-xs text-zinc-400">{formatDate(article.published_at)}</span>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
