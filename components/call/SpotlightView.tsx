'use client'

import { LayoutGrid } from 'lucide-react'

import type { Participant } from '@/types'
import { VideoTile } from '@/components/call/VideoTile'

/**
 * Speaker/spotlight layout: one participant (or a shared screen) fills the
 * stage with `object-contain` so nothing is cropped, while everyone else sits
 * in a filmstrip that never covers the stage: down the side on wide screens,
 * along the bottom on phones. Tap a thumbnail to swap who's in the spotlight.
 */
export function SpotlightView({
  participants,
  focusedPeerId,
  mirrorLocal,
  localSpeaking,
  onFocus,
  onExit,
}: {
  participants: Participant[]
  focusedPeerId: string
  /** Mirror the local tile (front camera, not screen-sharing). */
  mirrorLocal: boolean
  localSpeaking: boolean
  onFocus: (peerId: string) => void
  onExit: () => void
}) {
  const focused = participants.find((p) => p.peerId === focusedPeerId)
  const others = participants.filter((p) => p.peerId !== focusedPeerId)
  if (!focused) return null

  return (
    <div className="flex size-full flex-col gap-3 sm:flex-row">
      <div className="relative min-h-0 min-w-0 flex-1">
        <VideoTile
          participant={focused}
          mirror={focused.isLocal && mirrorLocal}
          localSpeaking={focused.isLocal ? localSpeaking : undefined}
          objectFit="contain"
        />
        {/* Top left is free here: the stage tile has no spotlight button. */}
        <button
          type="button"
          onClick={onExit}
          className="absolute left-2 top-2 flex h-9 items-center gap-1.5 rounded-full bg-black/60 px-3 text-[0.8125rem] font-medium text-white backdrop-blur transition-colors hover:bg-black/80"
        >
          <LayoutGrid className="size-4" aria-hidden="true" />
          Back to grid
        </button>
      </div>

      {others.length > 0 && (
        <ul
          aria-label="Others in the call"
          // Padding leaves room for the focus outline, which the scroller would clip.
          className="flex shrink-0 gap-2 overflow-x-auto p-1 sm:w-48 sm:flex-col sm:overflow-y-auto sm:overflow-x-visible"
        >
          {others.map((p) => (
            <li key={p.peerId} className="w-32 shrink-0 sm:w-full">
              <button
                type="button"
                onClick={() => onFocus(p.peerId)}
                aria-label={`Spotlight ${p.displayName}`}
                className="block aspect-video w-full overflow-hidden rounded-xl"
              >
                <VideoTile
                  participant={p}
                  mirror={p.isLocal && mirrorLocal}
                  localSpeaking={p.isLocal ? localSpeaking : undefined}
                  compact
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
