'use client'

import { Maximize2, MicOff, VideoOff } from 'lucide-react'

import { useAudioLevel } from '@/hooks/useAudioLevel'
import { cn, initialsFromName } from '@/lib/utils'
import type { Participant } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ConnectionBadge } from '@/components/call/ConnectionBadge'
import { StreamVideo } from '@/components/call/StreamVideo'
import styles from './call.module.css'

/**
 * A single participant tile: live video (or their picture), name, mic and
 * camera state, a connection warning when needed, and a violet ring while
 * they speak. The local tile is muted to prevent echo.
 */
export function VideoTile({
  participant,
  mirror,
  localSpeaking,
  objectFit = 'cover',
  compact = false,
  onExpand,
}: {
  participant: Participant
  mirror: boolean
  /** Pre-computed speaking state for the local tile (avoids a 2nd AudioContext). */
  localSpeaking?: boolean
  objectFit?: 'cover' | 'contain'
  /** Smaller overlays for thumbnail use. */
  compact?: boolean
  /** When set, shows a "spotlight" button that enlarges this tile. */
  onExpand?: () => void
}) {
  const showVideo = Boolean(participant.videoEnabled && participant.stream)
  const name = participant.isLocal ? `${participant.displayName} (you)` : participant.displayName

  // Remote tiles analyse their own incoming audio; the local tile reuses the
  // value computed once by the parent.
  const remoteSpeaking = useAudioLevel(
    participant.isLocal ? null : participant.stream,
    participant.audioEnabled,
  )
  const speaking =
    (participant.isLocal ? localSpeaking : remoteSpeaking) ?? false

  return (
    <div
      className={cn(
        'group relative size-full overflow-hidden rounded-2xl border bg-card transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none',
        styles.tileIn,
        compact && 'rounded-xl',
        speaking
          ? 'border-[#8f78ea] shadow-[0_0_0_2px_#8f78ea]'
          : 'border-border',
      )}
    >
      {showVideo ? (
        <StreamVideo
          stream={participant.stream}
          muted={participant.isLocal}
          mirror={mirror}
          objectFit={objectFit}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-[radial-gradient(closest-side,rgb(109_79_216/0.16),transparent)]">
          <Avatar className={compact ? 'size-10' : 'size-16 sm:size-20'}>
            {participant.avatarUrl ? (
              <AvatarImage src={participant.avatarUrl} alt="" />
            ) : null}
            <AvatarFallback className={compact ? 'text-sm' : 'text-2xl'}>
              {initialsFromName(participant.displayName)}
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      {/* Shown all the time on touch screens (there's no hover to reveal it).
          With a mouse it fades in on hover, and on keyboard focus. */}
      {onExpand && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onExpand()
          }}
          aria-label={`Spotlight ${name}`}
          title="Spotlight"
          className="absolute left-2 top-2 flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-[opacity,background-color] duration-150 hover:bg-black/80 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0"
        >
          <Maximize2 className="size-4" aria-hidden="true" />
        </button>
      )}

      {/* Top right: a connection warning (remote only) and camera-off. */}
      <div className="absolute right-2 top-2 flex items-center gap-1.5">
        {!participant.isLocal && (
          <ConnectionBadge state={participant.connectionState} compact={compact} />
        )}
        {!participant.videoEnabled && (
          <span
            className="flex size-7 items-center justify-center rounded-full bg-black/60 backdrop-blur"
            title="Camera off"
          >
            <VideoOff className="size-3.5 text-white" aria-hidden="true" />
            <span className="sr-only">Camera off</span>
          </span>
        )}
      </div>

      {/* Bottom left: name and mic state. */}
      <div
        className={cn(
          'absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full bg-black/60 font-medium text-white backdrop-blur',
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-[0.8125rem]',
        )}
      >
        {!participant.audioEnabled && (
          <>
            <MicOff className="size-3.5 shrink-0 text-red-400" aria-hidden="true" />
            <span className="sr-only">Muted:</span>
          </>
        )}
        <span className="truncate">{name}</span>
      </div>
    </div>
  )
}
