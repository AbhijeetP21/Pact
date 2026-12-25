'use client'

import {
  Aperture,
  AudioLines,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import type { MediaState } from '@/types'
import styles from './call.module.css'

export type ControlBarProps = {
  mediaState: MediaState
  localSpeaking: boolean
  chatOpen: boolean
  chatUnread: number
  /** Phone/tablet: show flip-camera, hide CPU-heavy effects. */
  isMobile: boolean
  /** Screen capture is supported (hidden on iOS Safari). */
  canScreenShare: boolean
  onToggleAudio: () => void
  onToggleVideo: () => void
  onFlipCamera: () => void
  onToggleScreenShare: () => void
  onToggleNoiseSuppression: () => void
  onToggleBackgroundBlur: () => void
  onToggleChat: () => void
  onLeave: () => void
}

/**
 * Pill-shaped call controls, centred under the video. The set adapts to the
 * device: phones get a flip-camera button and drop the CPU-heavy effects
 * (blur, noise), which keeps the pill inside a narrow screen.
 *
 * Colours carry meaning: red means "you're off" (mic, camera) or "leave";
 * violet means an extra is on (effects, sharing, chat).
 */
export function ControlBar({
  mediaState,
  localSpeaking,
  chatOpen,
  chatUnread,
  isMobile,
  canScreenShare,
  onToggleAudio,
  onToggleVideo,
  onFlipCamera,
  onToggleScreenShare,
  onToggleNoiseSuppression,
  onToggleBackgroundBlur,
  onToggleChat,
  onLeave,
}: ControlBarProps) {
  return (
    <div
      className="flex justify-center px-2 pt-3 sm:px-4"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.875rem)' }}
    >
      {/* overflow-x is a last-resort safety net for tiny screens. overflow-y
          stays hidden: a non-visible overflow-x would make it auto, and a
          scrollbar could flicker. The speaking ring and focus outline fit
          inside the pill's padding, so nothing is clipped. */}
      <div
        role="toolbar"
        aria-label="Call controls"
        className="flex max-w-full items-center gap-1.5 overflow-x-auto overflow-y-hidden rounded-full border bg-[rgb(21_19_29/0.88)] p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.45)] backdrop-blur sm:gap-2 sm:p-2"
      >
        <ControlButton
          tone={mediaState.audioEnabled ? 'plain' : 'off'}
          speaking={mediaState.audioEnabled && localSpeaking}
          disabled={!mediaState.hasMic}
          onClick={onToggleAudio}
          label={mediaState.audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
          pressed={!mediaState.audioEnabled}
        >
          {mediaState.audioEnabled ? <Mic /> : <MicOff />}
        </ControlButton>

        <ControlButton
          tone={mediaState.videoEnabled ? 'plain' : 'off'}
          disabled={!mediaState.hasCamera}
          onClick={onToggleVideo}
          label={mediaState.videoEnabled ? 'Turn camera off' : 'Turn camera on'}
          pressed={!mediaState.videoEnabled}
        >
          {mediaState.videoEnabled ? <Video /> : <VideoOff />}
        </ControlButton>

        {isMobile && mediaState.hasCamera && mediaState.hasMultipleCameras && (
          <ControlButton onClick={onFlipCamera} label="Flip camera">
            <SwitchCamera />
          </ControlButton>
        )}

        {/* CPU-heavy effects are desktop-only — they overheat phones in a mesh. */}
        {!isMobile && (
          <>
            <ControlButton
              tone={mediaState.noiseSuppression ? 'on' : 'plain'}
              onClick={onToggleNoiseSuppression}
              label="Noise cancellation"
              pressed={mediaState.noiseSuppression}
            >
              <AudioLines />
            </ControlButton>

            <ControlButton
              tone={mediaState.backgroundBlur ? 'on' : 'plain'}
              onClick={onToggleBackgroundBlur}
              label="Background blur"
              pressed={mediaState.backgroundBlur}
            >
              <Aperture />
            </ControlButton>
          </>
        )}

        {canScreenShare && (
          <ControlButton
            tone={mediaState.screenSharing ? 'on' : 'plain'}
            onClick={onToggleScreenShare}
            label={mediaState.screenSharing ? 'Stop sharing your screen' : 'Share your screen'}
          >
            <MonitorUp />
          </ControlButton>
        )}

        <ControlButton
          tone={chatOpen ? 'on' : 'plain'}
          onClick={onToggleChat}
          label={
            chatUnread > 0
              ? `Chat, ${chatUnread} unread`
              : chatOpen
                ? 'Close chat'
                : 'Open chat'
          }
          expanded={chatOpen}
          badge={chatUnread}
        >
          <MessageSquare />
        </ControlButton>

        <span className="mx-0.5 h-6 w-px shrink-0 bg-border sm:mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onLeave}
          aria-label="Leave call"
          title="Leave call"
          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--danger)] px-3.5 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[var(--danger-hover)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 min-[360px]:h-11 sm:h-12 sm:px-5"
        >
          <PhoneOff className="size-5" aria-hidden="true" />
          <span className="max-sm:hidden">Leave</span>
        </button>
      </div>
    </div>
  )
}

function ControlButton({
  children,
  onClick,
  label,
  tone = 'plain',
  speaking,
  pressed,
  expanded,
  badge,
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  label: string
  /** plain: default; off: mic/camera is off (red); on: an extra is on (violet). */
  tone?: 'plain' | 'off' | 'on'
  speaking?: boolean
  /** For toggles: aria-pressed. */
  pressed?: boolean
  /** For the chat button: aria-expanded. */
  expanded?: boolean
  badge?: number
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      title={label}
      className={cn(
        'relative flex size-10 shrink-0 items-center justify-center rounded-full text-white transition-[background-color,transform] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 min-[360px]:size-11 sm:size-12',
        '[&_svg]:size-5',
        tone === 'plain' && 'bg-white/[0.08] hover:bg-white/15',
        tone === 'off' && 'bg-[var(--danger)] hover:bg-[var(--danger-hover)]',
        tone === 'on' && 'bg-primary hover:bg-[var(--violet-hover)]',
        speaking && styles.speaking,
        disabled &&
          'cursor-not-allowed opacity-40 hover:bg-white/[0.08] active:scale-100',
      )}
    >
      <span aria-hidden="true">{children}</span>
      {badge && badge > 0 ? (
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 flex min-w-5 items-center justify-center rounded-full bg-[var(--warm)] px-1 text-xs font-bold leading-5 text-[#1a1208]"
        >
          {badge > 9 ? '9+' : badge}
        </span>
      ) : null}
    </button>
  )
}
