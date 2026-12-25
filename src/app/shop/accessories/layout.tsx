import type { Metadata } from 'next'
import { getStoreRequestContext } from '@/lib/storeSeo'

export async function generateMetadata(): Promise<Metadata> {
  const { isStore, canonical } = await getStoreRequestContext()

  const title = isStore
    ? 'Accessories | LiftingSocial Store'
    : 'Accessories | Lifting Social Shop'
  const description = 'Essential weightlifting gear - belts, wraps, straps, and more to support your lifts.'

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  }
}

export default function AccessoriesLayout({ children }: { children: React.ReactNode }) {
  return children
}
