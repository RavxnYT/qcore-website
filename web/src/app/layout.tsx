import type { Metadata, Viewport } from 'next'
import { Archivo, Martian_Mono } from 'next/font/google'
import { env } from '@/env'
import { BOOT_SCRIPT } from '@/lib/theme'
import '@/styles/globals.css'

const archivo = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-archivo' })
const martian = Martian_Mono({ subsets: ['latin'], variable: '--font-martian', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: { default: 'Qcore | Billiards & E-Sports Lounge in Lebanon', template: '%s | Qcore' },
  // Demo prices and hours must not turn up in a search for Qcore.
  robots: env.ALLOW_DEMO_DATA ? { index: false, follow: false } : undefined,
  description:
    'Esports and billiards in Tabarja, Aqua, Kfarhabab and Zouk. Find a branch, book a station and join tournaments.',
}
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#060a07' },
    { media: '(prefers-color-scheme: light)', color: '#eef4ec' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script below changes attributes on <html> before React starts, so a difference here is expected.
    <html
      lang="en"
      data-theme="night"
      className={`${archivo.variable} ${martian.variable}`}
      suppressHydrationWarning
    >
      <head>
        <noscript>
          <style>
            {
              '.chapter-pinned { height: auto } .chapter-stop { position: relative; min-height: 100svh } .skip-chapter, .branch-skip { display: none } .branch-bar { position: static; padding-top: 6rem }'
            }
          </style>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
