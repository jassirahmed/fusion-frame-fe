import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/providers'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const viewport: Viewport = {
  themeColor: '#7c3aed',
}

export const metadata: Metadata = {
  title: {
    default: 'FusionFrame – AI Media Generation Platform',
    template: '%s | FusionFrame',
  },
  description: 'Generate stunning AI images, videos, face swaps, and more with FusionFrame – the ultimate AI-powered media generation platform.',
  keywords: ['AI', 'image generation', 'video generation', 'face swap', 'text to image', 'AI art'],
  manifest: '/manifest.json',
  openGraph: {
    title: 'FusionFrame – AI Media Generation Platform',
    description: 'Generate stunning AI images, videos, face swaps, and more.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
