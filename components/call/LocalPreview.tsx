'use client'

import { Mic, MicOff, Video, VideoOff } from 'lucide-react'

import { useAudioLevel } from '@/hooks/useAudioLevel'
import { cn, initialsFromName } from '@/lib/utils'
import type { MediaState } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { StreamVideo } from '@/components/call/StreamVideo'

/**
 * Lobby camera/mic preview shown before joining. Lets the user check and toggle
 * their devices, with a live speaking ring and a "we can hear you" line, so
 * they're never surprised by how they look or sound once in the call.
 */
export function LocalPreview({
  mediaState,
  displayName,
  avatarUrl,
  onToggleAudio,
  onToggleVideo,
}: {
  mediaState: MediaState
  displayName: string
  avatarUrl: string | null
  onToggleAudio: () => void
  onToggleVideo: () => void
}) {
  const speaking = useAudioLevel(mediaState.localStream, mediaState.audioEnabled)
  const showVideo = Boolean(mediaState.videoEnabled && mediaState.localStream)

  const micLine = !mediaState.hasMic
    ? 'No microphone found'
    : !mediaState.audioEnabled
      ? 'Your mic is off'
      : speaking
        ? 'We can hear you'
        : 'Say something to test your mic'

  return (
    <div
      className={cn(
        // Portrait on phones, landscape on wider screens; never taller than
        // about half a phone screen, so the Join button stays in reach.
        'relative aspect-[4/5] max-h-[56svh] w-full overflow-hidden rounded-2xl border bg-card transition-shadow duration-200 sm:aspect-video sm:max-h-none',
        speaking
          ? 'border-primary shadow-[0_0_0_2px_var(--color-primary)]'
          : 'border-border',
      )}
    >
      {showVideo ? (
        <StreamVideo stream={mediaState.localStream} muted mirror />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-3">
          <Avatar className="size-24">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
            <AvatarFallback className="text-3xl">
              {initialsFromName(displayName)}
            </AvatarFallback>
          </Avatar>
          <p className="text-[0.9375rem] text-muted-foreground">
            {mediaState.hasCamera ? 'Your camera is off' : 'No camera found'}
          </p>
        </div>
      )}

      {/* Mic check, then the two device toggles. */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-4 pb-4 pt-12">
        {/* Not a live region: it flips with every word, which would flood a
            screen reader. */}
        <p className="flex items-center gap-2 text-[0.9375rem] font-medium text-white">
          <span
            aria-hidden="true"
            className={cn(
              'inline-block size-2 rounded-full transition-colors',
              speaking ? 'bg-[#8f78ea]' : 'bg-white/45',
            )}
          />
          {micLine}
        </p>
        <div className="flex items-center gap-3">
          <PreviewToggle
            off={!mediaState.audioEnabled}
            disabled={!mediaState.hasMic}
            onClick={onToggleAudio}
            label={mediaState.audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
          >
            {mediaState.audioEnabled ? (
              <Mic className="size-5" />
            ) : (
              <MicOff className="size-5" />
            )}
          </PreviewToggle>
          <PreviewToggle
            off={!mediaState.videoEnabled}
            disabled={!mediaState.hasCamera}
            onClick={onToggleVideo}
            label={mediaState.videoEnabled ? 'Turn camera off' : 'Turn camera on'}
          >
            {mediaState.videoEnabled ? (
              <Video className="size-5" />
            ) : (
              <VideoOff className="size-5" />
            )}
          </PreviewToggle>
        </div>
      </div>
    </div>
  )
}

function PreviewToggle({
  children,
  onClick,
  label,
  off,
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  label: string
  off?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'flex size-12 items-center justify-center rounded-full text-white transition-[background-color,transform] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100',
        off
          ? 'bg-red-600 hover:bg-red-700'
          : 'bg-white/15 backdrop-blur hover:bg-white/25',
        disabled && 'cursor-not-allowed opacity-40 hover:bg-white/15 active:scale-100',
      )}
    >
      {children}
    </button>
  )
}
