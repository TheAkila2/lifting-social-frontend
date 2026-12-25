import type { Metadata } from 'next'
import { getStoreRequestContext } from '@/lib/storeSeo'

export async function generateMetadata(): Promise<Metadata> {
  const { isStore, canonical } = await getStoreRequestContext()

  const title = isStore
    ? 'LiftingSocial Store | Premium Weightlifting Gear in Sri Lanka'
    : 'Premium Gear for Champions | Lifting Social Shop'
  const description = isStore
    ? "LiftingSocial Store - Sri Lanka's dedicated weightlifting storefront. Shop premium apparel, accessories, and supplements built for champions."
    : 'Shop premium gear for champions, plus apparel, accessories, and supplements nutrition.'

  return {
    // Absolute: this already carries full branding (different per domain),
    // so it must bypass the root layout's "%s | LiftingSocial" template
    // rather than being wrapped by it again.
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  }
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children
}
