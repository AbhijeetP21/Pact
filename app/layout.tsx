import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import { validateEnv } from '@/lib/env'
import { themeInitScript, THEME_COLORS } from '@/lib/theme'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

// Fail fast at startup if required configuration is missing.
validateEnv()

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Pact: Private P2P video calls',
  description:
    'End-to-end encrypted video calls for up to five people. Audio and video go straight between devices, so no server can watch or listen.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Draw under the notch/home indicator so the call UI can use the full screen
  // (the control bar handles safe-area insets itself).
  viewportFit: 'cover',
  // The theme script in <head> updates this to match the chosen theme.
  themeColor: THEME_COLORS.dark,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // `dark` is the no-JavaScript default; the script below swaps it before
    // the first paint to match the reader's System / Light / Dark choice.
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
