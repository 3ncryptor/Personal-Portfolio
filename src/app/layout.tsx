import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import type { ReactNode } from 'react'

import { INTRO_SCRIPT } from '@/features/easter/intro-script'
import { Cursor } from '@/features/shell/components/Cursor'
import { Reveal } from '@/features/shell/components/Reveal'
import { Toaster } from '@/features/shell/components/Toaster'
import { THEME_SCRIPT } from '@/features/shell/theme-script'
import { siteUrl } from '@/lib/site'

import './globals.css'

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap'
})
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap'
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Aryan Vibhuti', template: '%s · Aryan Vibhuti' },
  description:
    'Backend and infrastructure engineer in New Delhi. Founder of BellCurve Studio. Pen tester for fun.',
  // Google Search Console ownership check for the vercel.app property (a public token)
  verification: { google: 'bBsuQaigiR1nJXEM6MPV7SwUzKceTWxFv1TejUNQeSs' }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f1ec' },
    { media: '(prefers-color-scheme: dark)', color: '#141110' }
  ]
}

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* sets the time-of-day theme before first paint (no flash) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* reveals only hide content when JS is running to show it again */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        {/* the first-visit intro plays once per visit: hide it before paint on later pages */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body id="top">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <Toaster />
        <Cursor />
        <Reveal />
        {/* Cookieless page views (see /privacy). Its script only exists on Vercel, so skip it elsewhere. */}
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  )
}
