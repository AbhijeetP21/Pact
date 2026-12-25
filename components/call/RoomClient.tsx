'use client'

import { useEffect, useState } from 'react'

import { useCall } from '@/hooks/useCall'
import { useAudioLevel } from '@/hooks/useAudioLevel'
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities'
import { useWakeLock } from '@/hooks/useWakeLock'
import { isWebRTCSupported } from '@/lib/utils'
import { CallNotice, NoticeLink } from '@/components/call/CallNotice'
import { InCall } from '@/components/call/InCall'
import { Lobby } from '@/components/call/Lobby'
import styles from './call.module.css'

export type RoomClientProps = {
  slug: string
  roomName: string | null
  maxParticipants: number
  user: {
    id: string
    displayName: string
    avatarUrl: string | null
  }
}

export function RoomClient(props: RoomClientProps) {
  // Resolved after mount to avoid an SSR/client mismatch. null = still checking.
  const [supported, setSupported] = useState<boolean | null>(null)
  useEffect(() => setSupported(isWebRTCSupported()), [])

  if (supported === null) {
    return <CallNotice busy title="Opening the room…" />
  }

  if (!supported) {
    return (
      <CallNotice
        title="This browser can't make Pact calls"
        body="Pact needs video calling (WebRTC) and access to your camera and microphone. Try the latest Chrome, Edge, Firefox or Safari."
        actions={<NoticeLink href="/">Go to the homepage</NoticeLink>}
      />
    )
  }

  return <CallExperience {...props} />
}

function CallExperience({ slug, roomName, maxParticipants, user }: RoomClientProps) {
  const {
    participants,
    mediaState,
    callStatus,
    inLobby,
    roomFull,
    turnAvailable,
    selfPeerId,
    chatMessages,
    sendChat,
    join,
    toggleAudio,
    toggleVideo,
    switchCamera,
    toggleNoiseSuppression,
    toggleBackgroundBlur,
    startScreenShare,
    stopScreenShare,
    leaveCall,
  } = useCall({ slug, maxParticipants, user })

  const { isMobile, canScreenShare } = useDeviceCapabilities()

  // Keep the screen awake while in an active call (esp. on phones).
  useWakeLock(callStatus === 'connected' || callStatus === 'reconnecting')

  // Local speaking drives the local tile ring and the mic button.
  const localSpeaking = useAudioLevel(mediaState.localStream, mediaState.audioEnabled)

  if (callStatus === 'acquiring-media') {
    return (
      <CallNotice
        busy
        title="Getting your camera and microphone ready"
        body="If your browser asks, allow Pact to use them."
      />
    )
  }

  if (callStatus === 'error') {
    return (
      <CallNotice
        title="We couldn't start your call"
        body="Pact couldn't use your camera and microphone, or couldn't reach the room. Check that this site is allowed to use them (usually in the address bar), then try again."
        actions={
          <>
            <button
              type="button"
              className={styles.button}
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
            <NoticeLink href="/" quiet>
              Go to the homepage
            </NoticeLink>
          </>
        }
      />
    )
  }

  if (inLobby) {
    return (
      <Lobby
        roomName={roomName}
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        maxParticipants={maxParticipants}
        mediaState={mediaState}
        roomFull={roomFull}
        turnAvailable={turnAvailable}
        isMobile={isMobile}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleNoiseSuppression={() => void toggleNoiseSuppression()}
        onToggleBackgroundBlur={() => void toggleBackgroundBlur()}
        onJoin={join}
      />
    )
  }

  // Active call (connecting / connected / reconnecting).
  return (
    <InCall
      slug={slug}
      roomName={roomName}
      maxParticipants={maxParticipants}
      participants={participants}
      callStatus={callStatus}
      mediaState={mediaState}
      localSpeaking={localSpeaking}
      selfPeerId={selfPeerId}
      chatMessages={chatMessages}
      isMobile={isMobile}
      canScreenShare={canScreenShare}
      onSendChat={sendChat}
      onToggleAudio={toggleAudio}
      onToggleVideo={toggleVideo}
      onFlipCamera={() => void switchCamera()}
      onToggleScreenShare={() => {
        if (mediaState.screenSharing) void stopScreenShare()
        else void startScreenShare()
      }}
      onToggleNoiseSuppression={() => void toggleNoiseSuppression()}
      onToggleBackgroundBlur={() => void toggleBackgroundBlur()}
      onLeave={() => void leaveCall()}
    />
  )
}
