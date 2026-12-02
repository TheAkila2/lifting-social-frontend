import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import RelatedArticles from '@/components/articles/RelatedArticles'

const SITE_URL = 'https://theliftingsocial.com'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface Article {
  id: string
  title: string
  slug: string
  excerpt?: string
  content?: string
  cover_image?: string
  image?: string
  media_gallery?: string[]
  category?: string
  published_at: string
  original_url?: string
  source_platform?: string
  seo_title?: string
  seo_description?: string
}

async function getArticle(slug: string): Promise<Article | null> {
  try {
    const res = await fetch(`${API_URL}/articles/${slug}`, { next: { revalidate: 300 } })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)

  if (!article) {
    return { title: 'Article Not Found' }
  }

  const title = article.seo_title || article.title
  const description = article.seo_description || article.excerpt || article.content?.slice(0, 160) || ''
  const image = article.cover_image || article.image
  const url = `${SITE_URL}/articles/${article.slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: article.published_at,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)

  if (!article) {
    notFound()
  }

  const image = article.cover_image || article.image
  const gallery = (article.media_gallery || []).filter((url) => url && url !== image)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: image ? [image] : undefined,
    datePublished: article.published_at,
    author: { '@type': 'Organization', name: 'Lifting Social' },
    publisher: { '@type': 'Organization', name: 'Lifting Social' },
    mainEntityOfPage: `${SITE_URL}/articles/${article.slug}`,
  }

  return (
    <div className="min-h-screen bg-white pt-10 sm:pt-14 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container mx-auto px-4 max-w-5xl">
        <Link
          href="/articles"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Articles
        </Link>

        <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-start mb-8">
          {image && (
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-100">
              <Image src={image} alt={article.title} fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" priority />
            </div>
          )}

          <div className={image ? '' : 'md:col-span-2'}>
            {article.category && (
              <span className="text-xs font-semibold uppercase tracking-widest text-red-600">{article.category}</span>
            )}
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-zinc-900 leading-tight mt-2 mb-3">
              {article.title}
            </h1>
            <p className="text-sm text-zinc-400 mb-6">{formatDate(article.published_at)}</p>

            <div className="prose prose-zinc max-w-none">
              {(article.content || '').split('\n').filter(Boolean).map((paragraph, i) => (
                <p key={i} className="text-zinc-700 leading-relaxed mb-4">{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {gallery.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            {gallery.map((url, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100">
                <Image src={url} alt={`${article.title} - image ${i + 2}`} fill className="object-cover" sizes="33vw" />
              </div>
            ))}
          </div>
        )}

        {article.source_platform === 'facebook' && article.original_url && (
          <a
            href={article.original_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 underline underline-offset-2 hover:text-brand-accent transition-colors mb-4"
          >
            View Original Facebook Post <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <RelatedArticles slug={article.slug} />
      </div>
    </div>
  )
}
