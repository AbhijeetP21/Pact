import Link from 'next/link'

import styles from './call.module.css'

/**
 * A full-screen message on the call route: opening the room, an unsupported
 * browser, a failed start, or a room that isn't available. It shares the
 * call's dark palette and puts the brand in the corner.
 *
 * `busy` swaps the title for a slowly breathing dot and announces the text.
 * Works in server components (loading.tsx, not-found.tsx) and client ones.
 */
export function CallNotice({
  title,
  body,
  busy = false,
  actions,
}: {
  title: string
  body?: string
  busy?: boolean
  actions?: React.ReactNode
}) {
  return (
    <div className={styles.notice}>
      <header className={styles.noticeBar}>
        <Link href="/" rel="home" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Pact
        </Link>
      </header>
      <main className={styles.noticeBody} aria-busy={busy || undefined}>
        {busy && <span className={styles.pulse} aria-hidden="true" />}
        <h1 className={styles.noticeTitle} role={busy ? 'status' : undefined}>
          {title}
        </h1>
        {body && <p className={styles.noticeText}>{body}</p>}
        {actions && <div className={styles.noticeActions}>{actions}</div>}
      </main>
    </div>
  )
}

/** Link styled as the notice's main button. */
export function NoticeLink({
  href,
  quiet = false,
  children,
}: {
  href: string
  quiet?: boolean
  children: React.ReactNode
}) {
  return (
    <Link href={href} className={quiet ? styles.buttonQuiet : styles.button}>
      {children}
    </Link>
  )
}
