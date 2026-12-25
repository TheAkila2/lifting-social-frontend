import type { Metadata } from 'next'
import { Inter, IBM_Plex_Sans, Outfit, Archivo, Montserrat } from 'next/font/google'
import './globals.css'
import AnnouncementBar from '@/components/layout/AnnouncementBar'
import Navbar from '@/components/layout/Navbar'
import ConditionalTrustBar from '@/components/layout/ConditionalTrustBar'
import ConditionalFooter from '@/components/layout/ConditionalFooter'
import { Providers } from './providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-ibm-plex',
  display: 'swap',
})

// Used only for the announcement bar and main nav bar, matching the bold
// grotesk look of the reference site (store.weightliftinghouse.com), which
// uses proprietary uploaded fonts we can't license/reuse directly.
const archivo = Archivo({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-nav',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
})

export const metadata: Metadata = {
  // A template gives every subpage a consistent "<Page> | LiftingSocial"
  // title instead of the previous mix of bare/unbranded titles (e.g. plain
  // "Login", "Fitness Events") that showed up inconsistently in Google's
  // search result sitelinks. The default (homepage, or any page with no
  // title of its own) is just the brand name.
  title: {
    default: 'LiftingSocial | Build for Champions',
    template: '%s | LiftingSocial',
  },
  description:
    'Premium gear for champions with supplements and nutrition, coaching, media support, fitness events, and the Lifting Social story.',
  keywords: 'premium gear, supplements, nutrition, coaching, media support, fitness events, lifting social',
  authors: [{ name: 'Lifting Social' }],
  icons: {
    icon: '/logo.svg',
  },
  openGraph: {
    siteName: 'LiftingSocial',
    title: 'LiftingSocial | Build for Champions',
    description: 'Shop premium gear, supplements, coaching, media support, and fitness events from Lifting Social.',
    type: 'website',
  },
  verification: {
    google: 'm-QE0gMGK93HzmOl922QcmXbEE6n0emfU7Aobf7ObHA',
    other: {
      'facebook-domain-verification': 'wnpakk8tt8mx2504ir3cx5wbx6feln',
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${ibmPlexSans.variable} ${archivo.variable} ${montserrat.variable}`}>
      <body className={`${inter.className} antialiased bg-white text-slate-900`}>
        <Providers>
          <AnnouncementBar />
          <Navbar />
          <ConditionalTrustBar />
          <main className="min-h-screen">
            {children}
          </main>
          <ConditionalFooter />
        </Providers>
      </body>
    </html>
  )
}
