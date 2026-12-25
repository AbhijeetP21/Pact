import { Figtree } from 'next/font/google'

/** Display and body face for Pact's public pages (homepage, sign-in). */
export const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
})
