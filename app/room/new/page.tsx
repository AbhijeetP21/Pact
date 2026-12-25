import { redirect } from 'next/navigation'

import { createServerClient } from '@/lib/supabase/server'
import { CreateRoomForm } from '@/components/room/CreateRoomForm'
import { FieldShell } from '@/components/brand/FieldShell'

export default async function NewRoomPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middleware already guards /room/*, but re-check so this page never renders
  // without a user (and TypeScript gets a non-null id).
  if (!user) {
    redirect('/login?next=/room/new')
  }

  return (
    <FieldShell
      title="Start a call"
      lede="Create a private room and share the link with up to four other people. Audio and video are encrypted from device to device."
      note="Rooms close 12 hours after you create them, so old links stop working."
    >
      <CreateRoomForm userId={user.id} />
    </FieldShell>
  )
}
