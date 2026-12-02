'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Newspaper } from 'lucide-react'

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

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ReadArticlesSection() {
  const [articles, setArticles] = useState<Article[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL
        if (!apiUrl) return
        const res = await fetch(`${apiUrl}/articles?limit=4`)
        if (!res.ok) return
        const json = await res.json()
        setArticles(Array.isArray(json.data) ? json.data : [])
      } catch (err) {
        console.warn('Home articles fetch failed', err)
      }
    })()
  }, [])

  if (articles.length === 0) return null

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-12"
        >
          <span className="text-xs tracking-widest text-brand-accent">
            <span className="font-montserrat font-bold normal-case">LiftingSocial</span>{' '}
            <span className="uppercase">News</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900 mt-1.5">
            Read the latest news
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {articles.map((article, index) => {
            const image = article.cover_image || article.image
            return (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Link
                  href={`/news/${article.slug}`}
                  className="group block bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-soft hover:border-zinc-200 transition-colors h-full"
                >
                  <div className="relative aspect-square bg-zinc-100 overflow-hidden">
                    {image ? (
                      <Image
                        src={image}
                        alt={article.title}
                        fill
                        className="object-cover"
                        sizes="(min-width: 1024px) 33vw, 50vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
                        <Newspaper className="w-8 h-8 text-zinc-600" />
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-5">
                    {article.category && (
                      <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-zinc-400">
                        {article.category}
                      </span>
                    )}
                    <h3 className="font-display text-sm sm:text-lg font-bold text-zinc-900 group-hover:text-brand-accent transition-colors line-clamp-2 leading-tight mt-1 sm:mt-1.5 mb-1">
                      {article.title}
                    </h3>
                    {article.excerpt && (
                      <p className="text-[10px] sm:text-sm text-zinc-500 line-clamp-1 sm:line-clamp-2 mb-1.5">{article.excerpt}</p>
                    )}
                    <span className="text-[10px] sm:text-xs text-zinc-400">{formatDate(article.published_at)}</span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex justify-end mt-6 sm:mt-8"
        >
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-zinc-600 hover:text-zinc-900 text-sm font-medium transition-colors group"
          >
            <span>View all news</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
