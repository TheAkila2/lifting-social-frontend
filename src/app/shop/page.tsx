'use client'

import { Suspense, useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import ShopHeader from '@/components/shop/ShopHeader'
import CategoryTiles from '@/components/shop/CategoryTiles'
import FeaturedProducts from '@/components/shop/FeaturedProducts'
import NewArrivals from '@/components/shop/NewArrivals'
import OffersDeals from '@/components/shop/OffersDeals'
import BundleOffers from '@/components/shop/BundleOffers'
import TestimonialsStrip from '@/components/shop/TestimonialsStrip'
import RecentlyViewed from '@/components/shop/RecentlyViewed'
import api from '@/lib/api'

interface ProductSection {
  title: string
  category: string
  slug: string
  products: any[]
}

const SECTION_CONFIG = [
  { title: 'Premium Gear for Champions', category: 'Accessories', slug: 'accessories' },
  { title: 'Shop Supplements / Nutrition', category: 'Supplements', slug: 'supplements' },
  { title: 'LiftingSocial Merch for Champions', category: 'Apparel', slug: 'apparel' }
]

function ProductCard({ product }: { product: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="group h-full"
    >
      <Link href={`/shop/product/${product._id || product.id}`} className="block h-full">
        <div className="bg-white rounded-[16px] overflow-hidden border border-zinc-200/80 shadow-soft hover:shadow-xl hover:border-zinc-300 transition-all duration-350 hover:-translate-y-1.5 h-full flex flex-col">
          {/* Product Image */}
          <div className="relative aspect-square bg-gradient-to-b from-zinc-50 to-zinc-100 overflow-hidden">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                width={800}
                height={800}
                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                <span className="text-white font-display font-semibold text-lg text-center px-4">{product.name}</span>
              </div>
            )}
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="absolute top-2.5 left-2.5 bg-red-600 text-white px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide shadow-sm">
                {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}% Off
              </span>
            )}
          </div>

          {/* Product Info */}
          <div className="p-3 sm:p-4 flex flex-col flex-grow">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              {product.category}
            </span>
            <h3 className="font-display font-semibold text-sm sm:text-base text-zinc-900 mt-1.5 mb-2 line-clamp-2 leading-snug group-hover:text-brand-accent transition-colors flex-grow">
              {product.name}
            </h3>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-base sm:text-lg text-zinc-900">
                  LKR {product.price?.toLocaleString()}
                </span>
                {product.comparePrice && (
                  <span className="text-zinc-400 text-xs line-through">
                    LKR {product.comparePrice.toLocaleString()}
                  </span>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-brand-accent group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

function CategorySections() {
  const [sections, setSections] = useState<ProductSection[]>([])

  useEffect(() => {
    let mounted = true
    
    const fetchProductsByCategory = async () => {
      try {
        const response = await api.get('/products')
        const allProducts = response.data

        // Apparel products are stored with category 'men'/'women', not the
        // literal string 'apparel' - matching on config.category directly
        // (as this used to) meant the Apparel section could never match any
        // product and would silently stay hidden.
        const matchesCategory = (product: any, category: string) => {
          const c = product.category?.toLowerCase()
          if (category.toLowerCase() === 'apparel') return c === 'men' || c === 'women'
          return c === category.toLowerCase()
        }

        const newSections = SECTION_CONFIG.map(config => ({
          title: config.title,
          category: config.category,
          slug: config.slug,
          products: allProducts
            .filter((product: any) => matchesCategory(product, config.category))
            .slice(0, 6)
        }))

        if (mounted) {
          setSections(newSections)
        }
      } catch (err) {
        console.error('Failed to fetch products', err)
      }
    }

    fetchProductsByCategory()
    
    return () => {
      mounted = false
    }
  }, [])

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Only show sections with at least one product */}
        {sections.filter(s => s.products.length > 0).map((section, sectionIndex) => (
          <div key={section.category} className={sectionIndex > 0 ? 'mt-16 sm:mt-20 md:mt-24' : ''}>
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
              <div>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900"
                >
                  {section.title}
                </motion.h2>
              </div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Link
                  href={`/shop?category=${section.slug}`}
                  className="inline-flex items-center gap-2 text-zinc-600 hover:text-zinc-900 text-sm font-medium transition-colors group"
                >
                  <span>View all</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </motion.div>
            </div>

            {/* Products - horizontal scroll strip on mobile, grid from sm up */}
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-8 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
              {section.products.map((product) => (
                <div key={product._id || product.id} className="w-[46vw] max-w-[200px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ShopContent() {
  return (
    <>
      <ShopHeader />

      {/* Brand mission strip */}
      <section className="bg-white py-6 sm:py-8 border-b border-zinc-100">
        <p className="text-center text-sm sm:text-base text-zinc-600 max-w-2xl mx-auto px-4">
          <span className="font-display font-semibold text-zinc-900">Lift. Train. Inspire.</span>{' '}
          Bringing Sri Lankan weightlifting closer to its athletes and fans, one order at a time.
        </p>
      </section>

      {/* Category navigation now lives in the main Navbar's
          Apparel/Accessories/Supplements dropdowns (both on the main site
          and on store.theliftingsocial.com), so this row would just
          duplicate it. */}

      {/* Equal-weight category tiles - so the homepage doesn't read as a
          single category's store just because that category currently has
          more stock or more active deals. */}
      <CategoryTiles />

      {/* Featured Products Section */}
      <FeaturedProducts />

      {/* New Arrivals Section - sorted by recency across every category */}
      <NewArrivals />

      {/* Offers & Deals Section */}
      <OffersDeals />

      {/* Bundle Offers Section */}
      <BundleOffers />

      {/* Three Category Sections */}
      <CategorySections />

      {/* Customer Testimonials */}
      <TestimonialsStrip />

      {/* Recently Viewed Section */}
      <RecentlyViewed />
    </>
  )
}

export default function ShopPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-32 bg-zinc-200 rounded-lg mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-zinc-200 rounded-lg aspect-square" />
              ))}
            </div>
          </div>
        </div>
      }>
        <ShopContent />
      </Suspense>
    </div>
  )
}
