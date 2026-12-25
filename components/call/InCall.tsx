'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { useBackGestureGuard } from '@/hooks/useBackGestureGuard'
import { getRoomUrl } from '@/lib/utils'
import type { CallStatus, ChatImage, ChatMessage, MediaState, Participant } from '@/types'
import { CallHeader } from '@/components/call/CallHeader'
import { ChatPanel } from '@/components/call/ChatPanel'
import { ControlBar } from '@/components/call/ControlBar'
import { ParticipantGrid } from '@/components/call/ParticipantGrid'
import { SpotlightView } from '@/components/call/SpotlightView'

export type InCallProps = {
  slug: string
  roomName: string | null
  maxParticipants: number
  participants: Participant[]
  callStatus: CallStatus
  mediaState: MediaState
  localSpeaking: boolean
  selfPeerId: string
  chatMessages: ChatMessage[]
  isMobile: boolean
  canScreenShare: boolean
  onSendChat: (text: string, image?: ChatImage) => void
  onToggleAudio: () => void
  onToggleVideo: () => void
  onFlipCamera: () => void
  onToggleScreenShare: () => void
  onToggleNoiseSuppression: () => void
  onToggleBackgroundBlur: () => void
  onLeave: () => void
}

/**
 * The live call: top bar, the video stage with its controls, and the chat.
 * Holds only screen state (spotlight, chat, fullscreen); the call itself
 * lives in useCall, so this can be shown with sample data too.
 */
export function InCall({
  slug,
  roomName,
  maxParticipants,
  participants,
  callStatus,
  mediaState,
  localSpeaking,
  selfPeerId,
  chatMessages,
  isMobile,
  canScreenShare,
  onSendChat,
  onToggleAudio,
  onToggleVideo,
  onFlipCamera,
  onToggleScreenShare,
  onToggleNoiseSuppression,
  onToggleBackgroundBlur,
  onLeave,
}: InCallProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [focusedPeerId, setFocusedPeerId] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(getRoomUrl(slug))
      setLinkCopied(true)
      toast.success('Room link copied')
      clearTimeout(copiedTimer.current)
      copiedTimer.current = setTimeout(() => setLinkCopied(false), 2000)
    } catch {
      toast.error("Couldn't copy the link")
    }
  }

  // Chat, with unread counted from the last message seen. (Counting by length
  // stopped working once the message cap was reached: the length stays put.)
  const [chatOpen, setChatOpen] = useState(false)
  const [lastSeenId, setLastSeenId] = useState<string | null>(null)
  const latestId = chatMessages[chatMessages.length - 1]?.id ?? null
  useEffect(() => {
    if (chatOpen) setLastSeenId(latestId)
  }, [chatOpen, latestId])
  let chatUnread = 0
  if (!chatOpen && latestId !== lastSeenId) {
    const seenAt = lastSeenId ? chatMessages.findIndex((m) => m.id === lastSeenId) : -1
    chatUnread = chatMessages.length - 1 - seenAt
  }

  // Back-swipe safety: during the call the browser back gesture must not
  // navigate away (which unmounts the room and ends the call). It closes the
  // chat if open, the natural "back from chat" on phones, or says how to leave.
  useBackGestureGuard(true, () => {
    if (chatOpen) {
      setChatOpen(false)
      return
    }
    toast("You're still in the call. Use Leave to hang up.", { id: 'back-guard' })
  })

  // Spotlight our own screen share while it's on.
  useEffect(() => {
    if (mediaState.screenSharing) setFocusedPeerId(selfPeerId)
    else setFocusedPeerId((prev) => (prev === selfPeerId ? null : prev))
  }, [mediaState.screenSharing, selfPeerId])

  // Drop the spotlight if that person leaves.
  useEffect(() => {
    if (focusedPeerId && !participants.some((p) => p.peerId === focusedPeerId)) {
      setFocusedPeerId(null)
    }
  }, [participants, focusedPeerId])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {})
    } else {
      void rootRef.current?.requestFullscreen().catch(() => {})
    }
  }

  const isSpotlight =
    focusedPeerId !== null && participants.some((p) => p.peerId === focusedPeerId)

  // Mirror the local tile only for the front camera with no screen share: a
  // mirrored rear camera (or shared screen) reads as reversed.
  const mirrorLocal = !mediaState.screenSharing && mediaState.facingMode === 'user'

  return (
    <div ref={rootRef} className="flex h-dvh flex-col bg-background">
      <CallHeader
        roomName={roomName}
        participantCount={participants.length}
        maxParticipants={maxParticipants}
        callStatus={callStatus}
        linkCopied={linkCopied}
        showFullscreen={!isMobile}
        isFullscreen={isFullscreen}
        onCopyLink={() => void copyInviteLink()}
        onToggleFullscreen={toggleFullscreen}
      />

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 px-[var(--side)] pt-1">
            {isSpotlight && focusedPeerId ? (
              <SpotlightView
                participants={participants}
                focusedPeerId={focusedPeerId}
                mirrorLocal={mirrorLocal}
                localSpeaking={localSpeaking}
                onFocus={setFocusedPeerId}
                onExit={() => setFocusedPeerId(null)}
              />
            ) : (
              <ParticipantGrid
                participants={participants}
                mirrorLocal={mirrorLocal}
                localSpeaking={localSpeaking}
                onFocus={setFocusedPeerId}
              />
            )}
          </div>

          <ControlBar
            mediaState={mediaState}
            localSpeaking={localSpeaking}
            chatOpen={chatOpen}
            chatUnread={chatUnread}
            isMobile={isMobile}
            canScreenShare={canScreenShare}
            onToggleAudio={onToggleAudio}
            onToggleVideo={onToggleVideo}
            onFlipCamera={onFlipCamera}
            onToggleScreenShare={onToggleScreenShare}
            onToggleNoiseSuppression={onToggleNoiseSuppression}
            onToggleBackgroundBlur={onToggleBackgroundBlur}
            onToggleChat={() => setChatOpen((o) => !o)}
            onLeave={onLeave}
          />
        </main>

        <ChatPanel
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          messages={chatMessages}
          selfPeerId={selfPeerId}
          onSend={onSendChat}
        />
      </div>
    </div>
  )
}
