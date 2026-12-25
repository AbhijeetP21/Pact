'use client'

import { Check, Link2, Maximize, Minimize } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { CallStatus } from '@/types'
import styles from './call.module.css'

const STATUS: Record<
  'connecting' | 'connected' | 'reconnecting',
  { label: string; tone: string }
> = {
  connecting: { label: 'Connecting…', tone: 'text-amber-300' },
  connected: { label: 'Connected', tone: 'text-emerald-400' },
  reconnecting: { label: 'Reconnecting…', tone: 'text-amber-300' },
}

/**
 * The call's top bar: where you are and who's here on the left; connection,
 * invite and fullscreen on the right. The brand mark here is not a link, so a
 * stray tap can't leave the call.
 */
export function CallHeader({
  roomName,
  participantCount,
  maxParticipants,
  callStatus,
  linkCopied,
  showFullscreen,
  isFullscreen,
  onCopyLink,
  onToggleFullscreen,
}: {
  roomName: string | null
  participantCount: number
  maxParticipants: number
  callStatus: CallStatus
  linkCopied: boolean
  showFullscreen: boolean
  isFullscreen: boolean
  onCopyLink: () => void
  onToggleFullscreen: () => void
}) {
  const status =
    callStatus === 'connected' || callStatus === 'reconnecting'
      ? STATUS[callStatus]
      : STATUS.connecting
  const settled = callStatus === 'connected'

  return (
    <header className="flex items-center justify-between gap-3 px-[var(--side)] py-3 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className={styles.mark} style={{ fontSize: '1.25rem' }} aria-hidden="true" />
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold leading-tight sm:text-lg">
            {roomName ?? 'Private room'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {participantCount} of {maxParticipants} in the call
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <p
          role="status"
          className={cn(
            'flex h-10 items-center gap-2 rounded-full border px-3 text-sm',
            status.tone,
          )}
        >
          <span className={settled ? styles.dot : styles.dotPulse} aria-hidden="true" />
          {/* Once settled, phones keep just the dot; the words return if it drops. */}
          <span className={cn('text-foreground', settled && 'max-sm:sr-only')}>
            {status.label}
          </span>
        </p>

        <button
          type="button"
          onClick={onCopyLink}
          aria-label={linkCopied ? 'Invite link copied' : 'Copy invite link'}
          title="Copy the room link to invite others"
          className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border px-2.5 text-sm text-foreground transition-colors hover:bg-muted sm:px-3.5"
        >
          {linkCopied ? (
            <Check className="size-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Link2 className="size-4" aria-hidden="true" />
          )}
          <span className="max-sm:hidden">{linkCopied ? 'Copied' : 'Invite'}</span>
        </button>

        {showFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="flex size-10 items-center justify-center rounded-full border text-foreground transition-colors hover:bg-muted"
          >
            {isFullscreen ? (
              <Minimize className="size-4" aria-hidden="true" />
            ) : (
              <Maximize className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </header>
  )
}
