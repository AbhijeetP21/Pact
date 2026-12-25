import Link from 'next/link'

import { ThemePicker } from '@/components/theme/ThemePicker'
import styles from './footer.module.css'

const REPO = 'https://github.com/AbhijeetP21/Pact'

// The string between the two cans. The travelling lights follow this path.
const STRING = 'M524 300Q735 378 942 290'

/**
 * Scenic footer: a quiet block of links over a night scene (dusk in the light
 * theme). Two houses on two hills, one lit window each, joined by a tin-can
 * string telephone: a private line with nothing in the middle, which is what a
 * Pact call is. Small lights travel both ways along the string, and stop when
 * the reader prefers reduced motion.
 */
export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div>
            <p className={styles.name}>
              <span className={styles.mark} aria-hidden="true" />
              Pact
            </p>
            <p className={styles.line}>
              Private video calls for up to five people, sent straight between your devices.
            </p>
          </div>
          <nav className={styles.nav} aria-label="Footer">
            <div>
              <p className={styles.group} id="footer-calls">
                Calls
              </p>
              <ul aria-labelledby="footer-calls">
                <li>
                  <Link href="/room/new">Start a call</Link>
                </li>
                {!signedIn && (
                  <li>
                    <Link href="/login">Sign in</Link>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <p className={styles.group} id="footer-learn">
                Learn
              </p>
              <ul aria-labelledby="footer-learn">
                <li>
                  <a href="#how">How a call travels</a>
                </li>
                <li>
                  <a href="#privacy">What servers see</a>
                </li>
                <li>
                  <a href={REPO}>Source code</a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className={styles.legal}>
          <p>© 2026 Pact</p>
          <ThemePicker labels />
          <p>
            <a href={`${REPO}/blob/main/LICENSE`}>Licence</a>
          </p>
        </div>
      </div>

      <svg
        className={styles.scene}
        viewBox="0 0 1440 540"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="pf-sky" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="540">
            <stop offset="0" className={styles.skyTop} />
            <stop offset="1" className={styles.skyLow} />
          </linearGradient>
          <radialGradient id="pf-glow">
            <stop offset="0" className={styles.glowIn} />
            <stop offset="1" className={styles.glowOut} />
          </radialGradient>
        </defs>

        {/* Sky: its top matches the footer background, so there is no seam */}
        <rect width="1440" height="540" fill="url(#pf-sky)" />

        {/* A few stars, high and sparse (hidden in the light theme) */}
        <g className={styles.stars}>
          <circle cx="160" cy="160" r="1.5" />
          <circle cx="352" cy="214" r="1" />
          <circle cx="640" cy="132" r="1.2" />
          <circle cx="1096" cy="200" r="1" />
          <circle cx="1268" cy="150" r="1.6" />
          <circle cx="1360" cy="246" r="1" />
        </g>

        {/* Far ridge, then the two hills, then the near ground */}
        <path className={styles.far} d="M0 392C200 356 420 372 720 362S1200 340 1440 372V540H0Z" />
        <path className={styles.mid} d="M0 448C150 398 320 348 470 348C620 348 720 398 830 470L830 540H0Z" />
        <path className={styles.mid2} d="M560 540C660 440 820 338 990 338C1160 338 1300 398 1440 438V540Z" />
        <path className={styles.near} d="M0 512C380 482 1000 494 1440 478V540H0Z" />

        {/* Small pines for scale */}
        <path className={styles.tree} d="M210 452l18-46 18 46Zm8 0v10h20v-10Z" />
        <path className={styles.tree} d="M250 444l14-36 14 36Z" />
        <path className={styles.tree} d="M1190 404l16-42 16 42Z" />
        <path className={styles.tree} d="M1226 414l13-34 13 34Z" />

        {/* Window light falling outward */}
        <circle cx="506" cy="282" r="86" fill="url(#pf-glow)" />
        <circle cx="958" cy="272" r="86" fill="url(#pf-glow)" />

        {/* Left house, window facing right */}
        <rect className={styles.wall} x="498" y="208" width="14" height="40" />
        <rect className={styles.wall} x="410" y="262" width="120" height="92" />
        <path className={styles.roof} d="M398 266 470 210l72 56Z" />
        <rect className={styles.door} x="426" y="312" width="22" height="42" rx="2" />
        <rect className={styles.window} x="494" y="282" width="24" height="28" rx="2" />

        {/* Right house, window facing left */}
        <rect className={styles.wall} x="1006" y="198" width="14" height="40" />
        <rect className={styles.wall} x="930" y="252" width="120" height="92" />
        <path className={styles.roof} d="M918 256 990 200l72 56Z" />
        <rect className={styles.door} x="1012" y="302" width="22" height="42" rx="2" />
        <rect className={styles.window} x="946" y="272" width="24" height="28" rx="2" />

        {/* The string telephone: one line, nothing in the middle */}
        <path className={styles.string} d={STRING} />
        <rect className={styles.can} x="514" y="294" width="10" height="13" rx="1.5" />
        <rect className={styles.can} x="942" y="284" width="10" height="13" rx="1.5" />

        {/* Voices travelling both ways along the string */}
        <g className={styles.signals}>
          {[
            { begin: '0s', points: '0;1;1' },
            { begin: '3s', points: '1;0;0' },
          ].map(({ begin, points }) => (
            <circle key={begin} r="3.5" opacity="0" className={styles.signal}>
              <animateMotion
                dur="6s"
                begin={begin}
                repeatCount="indefinite"
                path={STRING}
                keyPoints={points}
                keyTimes="0;0.55;1"
                calcMode="linear"
              />
              {/* Visible while travelling, then fades out at the far can */}
              <animate
                attributeName="opacity"
                dur="6s"
                begin={begin}
                repeatCount="indefinite"
                values="0;1;1;0;0"
                keyTimes="0;0.06;0.5;0.58;1"
              />
            </circle>
          ))}
        </g>
      </svg>
    </footer>
  )
}
