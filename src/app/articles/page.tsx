'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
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
  featured?: boolean
}

const LIMIT = 12

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function ArticleCard({ article }: { article: Article }) {
  const image = article.cover_image || article.image
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-soft hover:border-zinc-200 transition-colors"
    >
      <div className="relative aspect-square bg-zinc-100 overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
            <Newspaper className="w-8 h-8 text-zinc-600" />
          </div>
        )}
      </div>
      <div className="p-3 sm:p-5">
        {article.category && (
          <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-zinc-400">{article.category}</span>
        )}
        <h3 className="font-display text-sm sm:text-lg font-bold text-zinc-900 group-hover:text-brand-accent transition-colors line-clamp-2 leading-tight mt-1 sm:mt-1.5 mb-1.5 sm:mb-2">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="hidden sm:block text-sm text-zinc-500 line-clamp-2 mb-3">{article.excerpt}</p>
        )}
        <span className="text-[10px] sm:text-xs text-zinc-400">{formatDate(article.published_at)}</span>
      </div>
    </Link>
  )
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)

    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) })

    api
      .get(`/articles?${params.toString()}`, { headers: { 'X-Suppress-Global-Error': '1' } })
      .then((res) => {
        if (!active) return
        setArticles(Array.isArray(res.data?.data) ? res.data.data : [])
        setTotal(res.data?.total || 0)
      })
      .catch(() => {
        if (active) {
          setArticles([])
          setTotal(0)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page])

  const featured = page === 1 ? articles[0] : null
  const gridArticles = featured ? articles.slice(1) : articles
  const totalPages = Math.max(1, Math.ceil(total / LIMIT))

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-zinc-950 py-8 sm:py-12 md:py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto"
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-3 sm:mb-4">
              Articles
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-zinc-400">
              News, updates, and stories from Sri Lanka&apos;s weightlifting community
            </p>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl">
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-zinc-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <Newspaper className="w-8 h-8 text-zinc-300 mx-auto mb-3" />
            <p className="text-zinc-500">No articles yet. Check back soon.</p>
          </div>
        ) : (
          <>
            {featured && (
              <Link
                href={`/articles/${featured.slug}`}
                className="group grid md:grid-cols-2 gap-6 md:gap-10 items-center mb-12 pb-12 border-b border-zinc-100"
              >
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-100">
                  {(featured.cover_image || featured.image) ? (
                    <Image
                      src={(featured.cover_image || featured.image) as string}
                      alt={featured.title}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
                      <Newspaper className="w-10 h-10 text-zinc-600" />
                    </div>
                  )}
                </div>
                <div>
                  {featured.category && (
                    <span className="text-xs font-semibold uppercase tracking-widest text-red-600">{featured.category}</span>
                  )}
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 leading-tight mt-2 mb-3 group-hover:text-brand-accent transition-colors">
                    {featured.title}
                  </h2>
                  {featured.excerpt && <p className="text-zinc-600 mb-3">{featured.excerpt}</p>}
                  <span className="text-xs text-zinc-400">{formatDate(featured.published_at)}</span>
                </div>
              </Link>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {gridArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                      page === i + 1 ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
