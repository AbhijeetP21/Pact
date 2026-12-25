'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react'

import type { MediaState } from '@/types'
import { LocalPreview } from '@/components/call/LocalPreview'
import styles from './call.module.css'

export type LobbyProps = {
  roomName: string | null
  displayName: string
  avatarUrl: string | null
  maxParticipants: number
  mediaState: MediaState
  roomFull: boolean
  /** false when the relay (TURN) server can't be reached; null = unknown. */
  turnAvailable: boolean | null
  /** Phones skip the CPU-heavy effects. */
  isMobile: boolean
  onToggleAudio: () => void
  onToggleVideo: () => void
  onToggleNoiseSuppression: () => void
  onToggleBackgroundBlur: () => void
  onJoin: () => void | Promise<void>
}

/**
 * The room's front door: check how you look and sound, choose effects, then
 * join. The room name comes first in reading order everywhere; wide screens
 * set the preview beside it.
 */
export function Lobby({
  roomName,
  displayName,
  avatarUrl,
  maxParticipants,
  mediaState,
  roomFull,
  turnAvailable,
  isMobile,
  onToggleAudio,
  onToggleVideo,
  onToggleNoiseSuppression,
  onToggleBackgroundBlur,
  onJoin,
}: LobbyProps) {
  const [joining, setJoining] = useState(false)

  async function join() {
    if (joining) return
    setJoining(true)
    try {
      await onJoin()
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className={styles.lobby}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.glowWarm} aria-hidden="true" />

      <header className={styles.lobbyBar}>
        <Link href="/" rel="home" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          Pact
        </Link>
      </header>

      <main className={styles.lobbyMain}>
        <div className={styles.lobbyHead}>
          <h1 className={styles.lobbyTitle}>{roomName ?? 'Private room'}</h1>
          <p className={styles.lobbyLede}>
            {roomFull
              ? `Sorry, ${displayName}: there's no space in this call right now.`
              : `Ready when you are, ${displayName}. Check how you look and sound, then join.`}
          </p>
        </div>

        <div className={styles.lobbyPreview}>
          <LocalPreview
            mediaState={mediaState}
            displayName={displayName}
            avatarUrl={avatarUrl}
            onToggleAudio={onToggleAudio}
            onToggleVideo={onToggleVideo}
          />
        </div>

        <div className={styles.lobbyPanel}>
          {roomFull ? (
            <div className={styles.alertDanger} role="alert">
              <p className={styles.alertTitle}>This room is full</p>
              <p className={styles.alertText}>
                All {maxParticipants} places are taken. Pact connects everyone
                directly to everyone else, and keeping rooms small is what keeps
                calls smooth.
              </p>
            </div>
          ) : (
            <>
              {turnAvailable === false && (
                <div className={styles.alertWarm} role="status">
                  <p className={styles.alertTitle}>The relay is unavailable</p>
                  <p className={styles.alertText}>
                    Some networks may not connect right now. You can still join:
                    people on the same network usually connect fine.
                  </p>
                </div>
              )}

              {/* Effects are CPU-heavy; hidden on phones to protect battery. */}
              {!isMobile && (
                <div className="grid gap-2.5">
                  <Setting
                    title="Noise cancellation"
                    hint="Removes steady background noise on your device. Best left off on a fast connection."
                    checked={mediaState.noiseSuppression}
                    onToggle={onToggleNoiseSuppression}
                  />
                  <Setting
                    title="Blur my background"
                    hint="Hides your surroundings, on your device."
                    checked={mediaState.backgroundBlur}
                    onToggle={onToggleBackgroundBlur}
                  />
                </div>
              )}

              <button
                type="button"
                className={styles.button}
                onClick={() => void join()}
                disabled={joining}
                aria-busy={joining || undefined}
              >
                {joining ? 'Joining…' : 'Join call'}
                {!joining && <ArrowRight className="size-5" aria-hidden="true" />}
              </button>
            </>
          )}

          <p className={styles.lobbyNote}>
            <Lock className="size-4" aria-hidden="true" />
            Audio and video are encrypted from your device to theirs.
          </p>

          <Link href="/" className={styles.lobbyBack}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the homepage
          </Link>
        </div>
      </main>
    </div>
  )
}

/** A full-width row that is itself the switch, so the whole row is clickable. */
function Setting({
  title,
  hint,
  checked,
  onToggle,
}: {
  title: string
  hint: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={styles.setting}
    >
      <span className={styles.settingText}>
        <span className={styles.settingTitle}>{title}</span>
        <span className={styles.settingHint}>{hint}</span>
      </span>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </button>
  )
}
