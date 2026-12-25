import Link from 'next/link'

import { createServerClient } from '@/lib/supabase/server'
import { figtree } from '@/lib/fonts'
import { JoinWithLink } from '@/components/room/JoinWithLink'
import { AccountMenu } from '@/components/auth/AccountMenu'
import { BlurDemo } from '@/components/home/BlurDemo'
import { GridDemo } from '@/components/home/GridDemo'
import { PactCallDiagram, SealDiagram, TypicalCallDiagram } from '@/components/home/Diagrams'
import { SiteFooter } from '@/components/home/SiteFooter'
import { ThemePicker } from '@/components/theme/ThemePicker'
import styles from '@/components/home/home.module.css'

// Pact's public address (the repository's homepage) and a readable sample room.
// Real rooms end in an 8-character random code instead; the caption says so.
const PUBLIC_HOST = 'pact.abhijeetpachpute.com'
const SAMPLE_ROOM = 'our-pact'
const REPO = 'https://github.com/AbhijeetP21/Pact'

export default async function Home() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const account = user
    ? {
        displayName:
          (user.user_metadata?.full_name as string | undefined) ??
          (user.user_metadata?.name as string | undefined) ??
          user.email?.split('@')[0] ??
          'You',
        email: user.email ?? null,
        avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      }
    : null

  return (
    <div className={`${figtree.variable} ${styles.page}`}>
      <header className={styles.bar}>
        <Link href="/" rel="home" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Pact
        </Link>
        <nav className={styles.menu} aria-label="Main">
          <a href="#how" className={styles.menuSecondary}>
            How it works
          </a>
          <a href="#privacy" className={styles.menuSecondary}>
            Privacy
          </a>
          <ThemePicker className={styles.menuTheme} />
          {account ? (
            <>
              {/* On phones this folds away: the account menu and the hero both offer it. */}
              <Link href="/room/new" className={styles.menuSecondary}>
                New call
              </Link>
              <AccountMenu user={account} />
            </>
          ) : (
            <Link href="/login">Sign in</Link>
          )}
        </nav>
      </header>

      <main>
        {/* Opening */}
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroArt} aria-hidden="true" />
          <h1 id="hero-title" className={styles.title}>
            Private video calls, device to device.
          </h1>
          <p className={styles.lede}>
            Talk with up to four other people. Your audio and video are encrypted from your device to theirs, so
            no server can watch or listen.
          </p>
          <div className={styles.heroAction}>
            <Link href="/room/new" className={styles.button}>
              Start a call
            </Link>
            <JoinWithLink />
            {!account && <p className={styles.note}>You sign in with Google or an email link.</p>}
          </div>
        </section>

        <div className={styles.flow}>
          {/* How a call travels */}
          <section id="how" className={styles.route} aria-labelledby="how-title">
            <h2 id="how-title" className={styles.heading}>
              Your call skips the middle.
            </h2>
            <figure className={`${styles.work} ${styles.diagram}`}>
              <figcaption className={styles.diagramTitle}>A typical group call</figcaption>
              <TypicalCallDiagram />
            </figure>
            <figure className={`${styles.other} ${styles.diagram}`}>
              <figcaption className={styles.diagramTitle}>
                A <span className={styles.brandWord}>Pact</span> call
              </figcaption>
              <PactCallDiagram />
            </figure>
            <p className={`${styles.context} ${styles.text}`}>
              In most group calls, everyone&apos;s video goes up to a company server, which sends it back out. In
              Pact, each device sends straight to every other one. A server only helps your devices find each
              other at the start. If a network blocks a direct path, a relay passes the packets along still
              encrypted, and it can&apos;t open them.
            </p>
          </section>

          {/* Share a link */}
          <section className={styles.share} aria-labelledby="share-title">
            <h2 id="share-title" className={styles.heading}>
              Share a link. They&apos;re in.
            </h2>
            <div className={styles.work}>
              <p className={styles.linkText}>
                <span className={styles.linkHost}>
                  {PUBLIC_HOST}/<wbr />
                  room/<wbr />
                </span>
                <span className={styles.linkSlug}>{SAMPLE_ROOM}</span>
              </p>
              <span className={styles.sample}>Sample link</span>
              <p className={styles.text}>
                Start a call and send the link however you like. Each person signs in, checks their camera and mic
                in a lobby, then joins. Real links end in a short random code, so nobody can guess their way into
                your room.
              </p>
            </div>
            <div className={styles.action}>
              <Link href="/room/new" className={styles.button}>
                Start a call
              </Link>
              <p className={styles.caption}>Rooms close 12 hours after you create them, so old links stop working.</p>
            </div>
          </section>

          {/* Encryption close-up */}
          <section className={styles.seal} aria-labelledby="seal-heading">
            <div className={`${styles.context} ${styles.stack}`}>
              <h2 id="seal-heading" className={styles.heading}>
                Encrypted the whole way.
              </h2>
              <p className={styles.text}>
                Pact is built on WebRTC, the calling technology inside your browser. It encrypts every call with
                DTLS-SRTP. That&apos;s part of the connection itself, not a setting you could forget to switch on.
              </p>
            </div>
            <div className={styles.work}>
              <SealDiagram />
            </div>
          </section>

          {/* What servers see */}
          <section id="privacy" className={styles.ledger} aria-labelledby="privacy-title">
            <h2 id="privacy-title" className={styles.heading}>
              What our servers handle, and what they never see.
            </h2>
            <div className={styles.records}>
              <div className={styles.list}>
                <h3>Passes through Pact&apos;s servers</h3>
                <ul>
                  <li>
                    <strong>Your sign-in</strong>
                    Your email address or Google account.
                  </li>
                  <li>
                    <strong>The room</strong>
                    Its name, its link and when it closes.
                  </li>
                  <li>
                    <strong>Who&apos;s in the room</strong>
                    So everyone can see who has joined.
                  </li>
                  <li>
                    <strong>Setup messages</strong>
                    The details your devices swap to find each other.
                  </li>
                  <li>
                    <strong>Chat messages</strong>
                    Passed along live and never saved.
                  </li>
                </ul>
              </div>
              <div className={`${styles.list} ${styles.listNever}`}>
                <h3>Never readable by a server</h3>
                <ul>
                  <li>
                    <strong>Your video</strong>
                    Encrypted on your device, decrypted on theirs.
                  </li>
                  <li>
                    <strong>Your audio</strong>
                    Same path, same encryption.
                  </li>
                  <li>
                    <strong>Your screen share</strong>
                    Sent like video, straight to the people in the call.
                  </li>
                  <li>
                    <strong>Your camera before blur</strong>
                    When blur is on, it&apos;s applied on your device, so the unblurred image never leaves it.
                  </li>
                </ul>
              </div>
              <p className={`${styles.recordsFoot} ${styles.caption}`}>
                Sign-in, rooms and setup messages run on Supabase. The relay, used only when a direct path is
                blocked, carries encrypted packets it can&apos;t open.
              </p>
            </div>
          </section>

          {/* On-device processing */}
          <section className={styles.device} aria-labelledby="device-title">
            <div className={`${styles.context} ${styles.stack}`}>
              <h2 id="device-title" className={styles.heading}>
                Blur and noise removal happen on your device.
              </h2>
              <p className={styles.text}>
                Turn on background blur and it runs in your browser, so your picture is blurred before it&apos;s sent.{' '}
                <strong>Noise suppression is off by default.</strong> It&apos;s a heavier step that can slow down
                older computers and make voices sound robotic, so switch it on when the room around you is loud.
              </p>
            </div>
            <div className={styles.work}>
              <BlurDemo />
            </div>
          </section>

          {/* Room for five */}
          <section className={styles.room} aria-labelledby="room-title">
            <div className={`${styles.context} ${styles.stack}`}>
              <h2 id="room-title" className={`${styles.heading} ${styles.big}`}>
                Room for five.
              </h2>
              <p className={styles.text}>
                The tiles rearrange to fit any screen, and a ring shows who&apos;s talking. Because every device
                sends its video to every other one, a room holds up to five people.
              </p>
            </div>
            <div className={styles.work}>
              <GridDemo />
            </div>
          </section>

          {/* Closing */}
          <section className={styles.close} aria-labelledby="close-title">
            <div className={`${styles.context} ${styles.stack}`}>
              <h2 id="close-title" className={styles.heading}>
                No recording. No transcription. No ads.
              </h2>
              <p className={styles.text}>
                Pact doesn&apos;t record your calls or analyse what&apos;s said. Chat disappears when the call ends.
              </p>
            </div>
            <div className={styles.action}>
              <Link href="/room/new" className={styles.button}>
                Start a call
              </Link>
              <p className={styles.caption}>
                Sign in with Google or an email link. Rooms close after 12 hours.{' '}
                <a className={styles.link} href={REPO}>
                  Read the source code
                </a>
                .
              </p>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter signedIn={Boolean(account)} />
    </div>
  )
}
