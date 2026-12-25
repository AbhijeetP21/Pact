import { Suspense } from 'react'

import { AuthForm } from '@/components/auth/AuthForm'
import { FieldShell } from '@/components/brand/FieldShell'

export default function LoginPage() {
  return (
    <FieldShell
      title="Sign in to Pact"
      lede="Start or join a private video call. Your audio and video are encrypted from your device to theirs."
      note="By continuing you agree that media is shared peer-to-peer. Pact never records or stores your audio or video."
    >
      <Suspense fallback={<div className="h-56" />}>
        <AuthForm />
      </Suspense>
    </FieldShell>
  )
}
