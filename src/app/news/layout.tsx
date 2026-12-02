import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LiftingSocial News',
  description: 'News, updates, athlete stories, and competition coverage from Lifting Social.',
}

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children
}
