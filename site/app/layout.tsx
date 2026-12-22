import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import { Footer, Header } from '../components/SiteChrome'
import { gumroadCheckoutUrl, publicSite } from '../lib/config'
import './globals.css'

const inter = Inter({ subsets: ['latin'], display: 'swap' })
const { siteUrl, supportEmail, storeUrl } = publicSite()
const checkoutUrl = gumroadCheckoutUrl() ?? ''

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || 'http://127.0.0.1:3000'),
  title: 'EYED — See a ticker. Go straight to it.',
  description: 'EYED helps you open cryptocurrency tickers directly on your preferred platform while browsing the web. $4 once.',
  openGraph: {
    title: 'EYED — See a ticker. Go straight to it.',
    description: 'Open a crypto ticker on the platform you already use. One payment. No subscription.',
    type: 'website',
  },
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  icons: {
    icon: [{ url: '/brand/eyed-icon-lime.png', type: 'image/png', sizes: '512x512' }],
    apple: [{ url: '/brand/eyed-icon-lime.png', type: 'image/png', sizes: '512x512' }],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Header checkoutUrl={checkoutUrl} />
        {children}
        <Footer support={supportEmail} store={storeUrl} />
      </body>
    </html>
  )
}
