import { figtree } from '@/lib/fonts'
import styles from '@/components/call/call.module.css'

/**
 * The live call screen stays dark whatever theme the reader picked: video
 * tiles and overlays are designed for a dark surround, as in most call apps.
 * The `dark` class re-scopes the tokens for everything inside, and the call
 * styles point them at Pact's own palette and type.
 */
export default function CallLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`dark ${figtree.variable}`} style={{ colorScheme: 'dark' }}>
      <div className={styles.call}>{children}</div>
    </div>
  )
}
