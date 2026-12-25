// Static SVG diagrams for the homepage. Colours and label sizes come from
// home.module.css (theme tokens, larger labels on phones). Each diagram has a
// text equivalent nearby.

import styles from './home.module.css'

const PEOPLE = ['You', 'Ana', 'Kofi', 'Mei', 'Leo']

// Five people around a circle, centre (240, 200), radius 140.
const POINTS: Array<[number, number]> = [
  [240, 66],
  [373, 163],
  [322, 319],
  [158, 319],
  [107, 163],
]

// Each name sits on the outside of its device, away from the lines that run
// to the centre, so no line ever crosses a label.
const LABELS: Array<{ dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> = [
  { dx: 0, dy: -32, anchor: 'middle' }, // You: above
  { dx: 40, dy: 6, anchor: 'start' }, // Ana: right
  { dx: 0, dy: 48, anchor: 'middle' }, // Kofi: below
  { dx: 0, dy: 48, anchor: 'middle' }, // Mei: below
  { dx: -40, dy: 6, anchor: 'end' }, // Leo: left
]

/**
 * A small dot that travels a route, fades out at the end, then repeats.
 * Hidden when the reader prefers reduced motion (see .dTravel in the CSS).
 */
function TravelDot({ path, dur, begin, className }: { path: string; dur: number; begin: number; className: string }) {
  return (
    <circle r="4.5" opacity="0" className={className}>
      <animateMotion path={path} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="linear" />
      <animate
        attributeName="opacity"
        dur={`${dur}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
        values="0;1;1;0;0"
        keyTimes="0;0.08;0.62;0.72;1"
      />
    </circle>
  )
}

const line = (a: number, b: number) => `M${POINTS[a][0]} ${POINTS[a][1]}L${POINTS[b][0]} ${POINTS[b][1]}`

function Device({ i }: { i: number }) {
  const [x, y] = POINTS[i]
  const label = LABELS[i]
  return (
    <g>
      <rect x={x - 30} y={y - 21} width="60" height="42" rx="7" className={styles.dNode} />
      <circle cx={x} cy={y - 4} r="7" className={styles.dGlyph} />
      <path d={`M${x - 12} ${y + 14}c2-8 7-11 12-11s10 3 12 11`} className={styles.dGlyph} />
      <text x={x + label.dx} y={y + label.dy} textAnchor={label.anchor} className={styles.dLabel}>
        {PEOPLE[i]}
      </text>
    </g>
  )
}

export function TypicalCallDiagram() {
  return (
    <svg viewBox="0 0 480 400" role="img" aria-labelledby="typical-title typical-desc">
      <title id="typical-title">A typical group call</title>
      <desc id="typical-desc">
        Five people each send their video up to one server in the middle, which forwards it to everyone else.
      </desc>
      {POINTS.map(([x, y], i) => (
        <line key={i} x1={x} y1={y} x2="240" y2="200" className={styles.dLine} />
      ))}
      <rect x="182" y="174" width="116" height="52" rx="8" className={styles.dHub} />
      <text x="240" y="206" textAnchor="middle" className={styles.dHubText}>
        Server
      </text>
      {/* Each stream goes up to the server, then back out to someone else */}
      <g className={styles.dTravel}>
        {POINTS.map(([x, y], i) => {
          const [nx, ny] = POINTS[(i + 2) % POINTS.length]
          return (
            <TravelDot key={i} path={`M${x} ${y}L240 200L${nx} ${ny}`} dur={4} begin={i * 0.8} className={styles.dDotPlain} />
          )
        })}
      </g>
      {/* Flow label beside the You–Server line, clear of every device */}
      <text x="250" y="128" className={styles.dSmall}>
        up, then back out
      </text>
      {POINTS.map((_, i) => (
        <Device key={i} i={i} />
      ))}
    </svg>
  )
}

export function PactCallDiagram() {
  const pairs: Array<[number, number]> = []
  for (let a = 0; a < POINTS.length; a++) {
    for (let b = a + 1; b < POINTS.length; b++) pairs.push([a, b])
  }

  return (
    <svg viewBox="0 0 480 400" role="img" aria-labelledby="pact-title pact-desc">
      <title id="pact-title">A Pact call</title>
      <desc id="pact-desc">
        Five people, each connected directly to every other person by an encrypted line. A server off to the side
        only helps them find each other at the start.
      </desc>
      {pairs.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={POINTS[a][0]}
          y1={POINTS[a][1]}
          x2={POINTS[b][0]}
          y2={POINTS[b][1]}
          className={styles.dWarm}
        />
      ))}
      {/* Streams go straight from person to person: a shorter trip */}
      <g className={styles.dTravel}>
        {(
          [
            [0, 2],
            [1, 3],
            [4, 1],
            [3, 2],
            [2, 4],
          ] as Array<[number, number]>
        ).map(([a, b], i) => (
          <TravelDot key={`${a}-${b}`} path={line(a, b)} dur={2.6} begin={i * 0.55} className={styles.dDotWarm} />
        ))}
      </g>
      <text x="240" y="396" textAnchor="middle" className={styles.dWarmText}>
        every line: direct and encrypted
      </text>

      {/* Setup server, top right. Its label sits to its left, above both dashed lines. */}
      <line x1="392" y1="46" x2="270" y2="70" className={styles.dDash} />
      <line x1="420" y1="50" x2="384" y2="142" className={styles.dDash} />
      <rect x="392" y="14" width="80" height="36" rx="7" className={styles.dHub} />
      <text x="432" y="38" textAnchor="middle" className={styles.dHubTextSmall}>
        Server
      </text>
      <text x="382" y="30" textAnchor="end" className={styles.dSmall}>
        setup only
      </text>

      {POINTS.map((_, i) => (
        <Device key={i} i={i} />
      ))}
    </svg>
  )
}

function Face({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="150" height="112" rx="10" className={styles.dTile} />
      <circle cx={x + 75} cy={y + 44} r="20" fill="#d9a585" />
      <path d={`M${x + 40} ${y + 112}c4-26 18-38 35-38s31 12 35 38Z`} fill="#5b4a8a" />
    </g>
  )
}

// Sample encrypted bytes. Five rows; the stream shows them twice so the scroll loops seamlessly.
const BYTE_ROWS = ['9f 3a c1 07 e4', '71 b8 0e 66 fa', 'd2 48 a7 3f 95', '0c 6e 2d 5b 13', 'c9 84 f0 3e a6']
const ROW_GAP = 24

/**
 * The "on the network" box: scrambled bytes drift slowly upward like a data
 * stream, faded at the top and bottom edges. The motion is a CSS transform
 * and stops under reduced motion (see .dStream in the CSS).
 */
function ByteStream({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  const cx = x + w / 2
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.25" stopColor="#fff" />
          <stop offset="0.75" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
          <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx="10" className={styles.dBytes} />
      <g mask={`url(#${id}-mask)`}>
        <g className={styles.dStream}>
          {[...BYTE_ROWS, ...BYTE_ROWS].map((row, i) => (
            <text key={i} x={cx} y={y + 30 + i * ROW_GAP} textAnchor="middle" className={styles.dCode}>
              {row}
            </text>
          ))}
        </g>
      </g>
    </g>
  )
}

/** Wide layout for tablets and desktops. Each verb sits above its own arrow. */
function SealWide() {
  return (
    <svg viewBox="0 0 760 230" className={styles.sealWide} role="img" aria-labelledby="seal-w-title seal-desc">
      <title id="seal-w-title">What your video looks like on the way</title>
      <Face x={10} y={60} />
      <text x="85" y="202" textAnchor="middle" className={styles.dLabel}>
        Your camera
      </text>

      <line x1="176" y1="116" x2="252" y2="116" className={styles.dArrow} />
      <path d="M252 110l10 6-10 6Z" className={styles.dArrowHead} />
      <text x="219" y="102" textAnchor="middle" className={styles.dSmall}>
        encrypts
      </text>

      <text x="380" y="42" textAnchor="middle" className={styles.dLabel}>
        On the network
      </text>
      <ByteStream id="seal-w" x={280} y={60} w={200} h={112} />
      <text x="380" y="202" textAnchor="middle" className={styles.dSmall}>
        DTLS-SRTP
      </text>

      <line x1="498" y1="116" x2="574" y2="116" className={styles.dArrow} />
      <path d="M574 110l10 6-10 6Z" className={styles.dArrowHead} />
      <text x="541" y="102" textAnchor="middle" className={styles.dSmall}>
        decrypts
      </text>

      <Face x={600} y={60} />
      <text x="675" y="202" textAnchor="middle" className={styles.dLabel}>
        Their screen
      </text>
    </svg>
  )
}

/** Tall layout for phones, so labels stay at reading size. */
function SealTall() {
  return (
    <svg viewBox="0 0 340 600" className={styles.sealTall} role="img" aria-labelledby="seal-t-title seal-desc">
      <title id="seal-t-title">What your video looks like on the way</title>
      <Face x={95} y={10} />
      <text x="170" y="150" textAnchor="middle" className={styles.dLabel}>
        Your camera
      </text>

      <line x1="170" y1="164" x2="170" y2="206" className={styles.dArrow} />
      <path d="M164 206l6 10 6-10Z" className={styles.dArrowHead} />
      <text x="186" y="194" className={styles.dSmall}>
        encrypts
      </text>

      <text x="170" y="244" textAnchor="middle" className={styles.dLabel}>
        On the network
      </text>
      <ByteStream id="seal-t" x={70} y={256} w={200} h={112} />
      <text x="170" y="392" textAnchor="middle" className={styles.dSmall}>
        DTLS-SRTP
      </text>

      <line x1="170" y1="404" x2="170" y2="446" className={styles.dArrow} />
      <path d="M164 446l6 10 6-10Z" className={styles.dArrowHead} />
      <text x="186" y="434" className={styles.dSmall}>
        decrypts
      </text>

      <Face x={95} y={462} />
      <text x="170" y="596" textAnchor="middle" className={styles.dLabel}>
        Their screen
      </text>
    </svg>
  )
}

export function SealDiagram() {
  return (
    <figure className={styles.diagram}>
      <p id="seal-desc" hidden>
        Your camera image is encrypted on your device, crosses the network as unreadable bytes, and is only
        decrypted on the other person&apos;s device.
      </p>
      <SealWide />
      <SealTall />
      <figcaption>
        <span className={styles.sample}>Illustration · sample bytes</span>
      </figcaption>
    </figure>
  )
}
