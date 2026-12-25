import type { Metadata } from 'next'
import { getStoreRequestContext } from '@/lib/storeSeo'

export async function generateMetadata(): Promise<Metadata> {
  const { isStore, canonical } = await getStoreRequestContext()

  const title = isStore
    ? 'Supplements / Nutrition | LiftingSocial Store'
    : 'Shop Supplements / Nutrition | Lifting Social Shop'
  const description = 'Shop supplements and nutrition built to fuel strength, recovery, and performance.'

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  }
}

export default function SupplementsLayout({ children }: { children: React.ReactNode }) {
  return children
}
