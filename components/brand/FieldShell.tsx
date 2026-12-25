import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { figtree } from '@/lib/fonts'
import { ThemePicker } from '@/components/theme/ThemePicker'
import styles from './shell.module.css'

/**
 * Layout for Pact's small task pages (sign in, start a call): the homepage's
 * field with two slowly drifting lights, the brand and theme choice on top,
 * and one column on the flat side for the task. The back link sits last.
 */
export function FieldShell({
  title,
  lede,
  note,
  children,
}: {
  title: string
  lede: React.ReactNode
  note?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className={`${figtree.variable} ${styles.page}`}>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.field} />
        <div className={styles.lightTwo} />
        <div className={styles.light} />
      </div>

      <header className={styles.bar}>
        <Link href="/" rel="home" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Pact
        </Link>
        <ThemePicker />
      </header>

      <main className={styles.panel}>
        <div className={styles.form}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lede}>{lede}</p>
          {children}
          {note && <p className={styles.note}>{note}</p>}
          <Link href="/" className={styles.back}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the homepage
          </Link>
        </div>
      </main>
    </div>
  )
}
