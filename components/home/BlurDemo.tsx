'use client'

import { useState } from 'react'

import styles from './home.module.css'

/**
 * Illustration of on-device background blur: the room behind the person blurs,
 * the person stays sharp. Drawn shapes only; no camera is used.
 */
export function BlurDemo() {
  const [on, setOn] = useState(true)

  return (
    <figure className={styles.blurDemo}>
      <div className={`${styles.blurFrame} ${on ? styles.blurOn : ''}`}>
        <div className={styles.blurBack} style={{ position: 'absolute', inset: 0 }}>
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="400" height="300" fill="#1d1a28" />
            {/* Window with lamp-warm light */}
            <rect x="34" y="34" width="118" height="132" rx="4" fill="#e8a06a" opacity="0.85" />
            <path d="M93 34v132M34 100h118" stroke="#1d1a28" strokeWidth="6" />
            {/* Shelf with books */}
            <rect x="250" y="70" width="128" height="8" fill="#3a3348" />
            <rect x="250" y="140" width="128" height="8" fill="#3a3348" />
            <rect x="258" y="36" width="14" height="34" fill="#6d4fd8" />
            <rect x="275" y="44" width="12" height="26" fill="#a65a4a" />
            <rect x="290" y="40" width="16" height="30" fill="#4a7a6a" />
            <rect x="318" y="48" width="30" height="22" rx="11" fill="#c9b48a" />
            <rect x="262" y="110" width="12" height="30" fill="#c9b48a" />
            <rect x="277" y="104" width="16" height="36" fill="#5a4f86" />
            <rect x="330" y="112" width="34" height="28" fill="#8a4f5a" />
            {/* Plant */}
            <rect x="40" y="222" width="40" height="44" rx="4" fill="#3a3348" />
            <path d="M60 222c-24-20-30-48-14-62 6 22 14 36 14 62Zm0 0c18-24 34-34 44-30-14 12-26 22-44 30Z" fill="#4a7a6a" />
            <rect y="262" width="400" height="38" fill="#2a2536" />
          </svg>
        </div>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* The person: head and shoulders, kept sharp */}
          <path d="M112 300c4-62 40-92 88-92s84 30 88 92Z" fill="#5b4a8a" />
          <circle cx="200" cy="146" r="50" fill="#d9a585" />
          <path d="M150 142c0-34 22-54 50-54s52 18 50 52c-10-18-26-24-50-24s-38 8-50 26Z" fill="#2a2030" />
        </svg>
      </div>
      <figcaption className={styles.blurControls}>
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={on}
          onClick={() => setOn((v) => !v)}
        >
          <span className={styles.toggleTrack} aria-hidden="true" />
          Blur background
        </button>
        <span className={styles.sample}>Illustration</span>
      </figcaption>
    </figure>
  )
}
