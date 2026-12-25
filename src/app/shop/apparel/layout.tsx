import type { Metadata } from 'next'
import { getStoreRequestContext } from '@/lib/storeSeo'

export async function generateMetadata(): Promise<Metadata> {
  const { isStore, canonical } = await getStoreRequestContext()

  const title = isStore
    ? 'Apparel | LiftingSocial Store'
    : 'Apparel | Lifting Social Shop'
  const description = 'Premium weightlifting apparel for men and women - performance meets style.'

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website' },
  }
}

export default function ApparelLayout({ children }: { children: React.ReactNode }) {
  return children
}
