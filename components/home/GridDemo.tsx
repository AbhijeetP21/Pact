'use client'

import { useState } from 'react'

import styles from './home.module.css'

// Sample people for the illustration only.
const PEOPLE = [
  { name: 'You', initials: 'Y', tile: '#2a2340' },
  { name: 'Ana', initials: 'A', tile: '#33243a' },
  { name: 'Kofi', initials: 'K', tile: '#232a3a' },
  { name: 'Mei', initials: 'M', tile: '#2b2a24' },
  { name: 'Leo', initials: 'L', tile: '#24312c' },
]

// Columns and a shrink factor per head count, so every layout fits the stage.
const LAYOUT: Record<number, { cols: number; fit: number }> = {
  1: { cols: 1, fit: 0.82 },
  2: { cols: 2, fit: 1 },
  3: { cols: 2, fit: 0.9 },
  4: { cols: 2, fit: 0.9 },
  5: { cols: 3, fit: 1 },
}

/** Pick 1–5 people and watch the tiles rearrange, like the real call grid. */
export function GridDemo() {
  const [count, setCount] = useState(5)
  const { cols, fit } = LAYOUT[count]

  return (
    <div className={styles.gridDemo}>
      <div className={styles.gridControls}>
        <div className={styles.seg} role="group" aria-label="People in the call">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === count}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <span>{count === 1 ? '1 person' : `${count} people`} · sample call</span>
      </div>

      <div className={styles.stage}>
        <ul
          className={styles.tiles}
          style={{ '--cols': cols, '--fit': fit, listStyle: 'none', padding: 0, margin: 0 } as React.CSSProperties}
          aria-label={`Call grid with ${count} ${count === 1 ? 'tile' : 'tiles'}`}
        >
          {PEOPLE.slice(0, count).map((p, i) => (
            <li
              key={p.name}
              className={`${styles.tile} ${i === 1 && count > 1 ? styles.speaking : ''}`}
              style={{ '--tile': p.tile } as React.CSSProperties}
            >
              <span className={styles.avatar} aria-hidden="true">
                {p.initials}
              </span>
              <span className={styles.tileName}>{p.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
