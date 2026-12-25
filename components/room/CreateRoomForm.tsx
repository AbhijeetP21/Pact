'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, Video } from 'lucide-react'
import { toast } from 'sonner'

import { createClient } from '@/lib/supabase/client'
import {
  cn,
  generateSlug,
  getRoomUrl,
  MAX_DISPLAY_NAME_LENGTH,
  sanitizeDisplayName,
} from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ShareLinkCard } from '@/components/room/ShareLinkCard'

// Rooms expire 12 hours after creation so stale links stop working.
const ROOM_TTL_MS = 12 * 60 * 60 * 1000
const MAX_SLUG_ATTEMPTS = 5

type Created = { slug: string; url: string }

export function CreateRoomForm({ userId }: { userId: string }) {
  const supabase = createClient()
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<Created | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)

    const displayName = sanitizeDisplayName(name)
    const expiresAt = new Date(Date.now() + ROOM_TTL_MS).toISOString()

    // Slug collisions are astronomically unlikely but cheap to retry against
    // the UNIQUE constraint, so we loop on the duplicate-key error.
    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      const slug = generateSlug()
      const { error } = await supabase.from('rooms').insert({
        slug,
        display_name: displayName,
        created_by: userId,
        expires_at: expiresAt,
      })

      if (!error) {
        setCreated({ slug, url: getRoomUrl(slug) })
        setSubmitting(false)
        return
      }

      if (error.code !== '23505') {
        toast.error(error.message || 'Could not create the room.')
        setSubmitting(false)
        return
      }
      // 23505 = unique_violation → try a fresh slug.
    }

    toast.error('Could not generate a unique room link. Please try again.')
    setSubmitting(false)
  }

  if (created) {
    return (
      // Fades up into place when the room is created (skipped under reduced motion).
      <div className="space-y-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
        <div className="space-y-2" role="status">
          <p className="text-xl font-semibold">Your room is ready</p>
          <p className="text-base text-muted-foreground">
            Share this link with up to four other people. Anyone with the link
            can join after signing in.
          </p>
        </div>

        <ShareLinkCard url={created.url} />

        <Link
          href={`/room/${created.slug}`}
          className={cn(buttonVariants({ size: 'lg' }), 'group/enter h-12 w-full gap-2 text-base active:scale-[0.98] motion-reduce:active:scale-100')}
        >
          Enter room
          <ArrowRight className="size-4 transition-transform duration-200 ease-out motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/enter:translate-x-0.5" />
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="room-name" className="text-base">
          Room name (optional)
        </Label>
        <Input
          id="room-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Friday standup"
          maxLength={MAX_DISPLAY_NAME_LENGTH}
          disabled={submitting}
          className="h-12 text-base sm:text-base"
          aria-describedby="room-name-hint"
        />
        <p id="room-name-hint" className="text-[0.9375rem] text-muted-foreground">
          Shown to people in the room. Leave blank for an unnamed room.
        </p>
      </div>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full gap-2 text-base active:scale-[0.98] motion-reduce:active:scale-100"
        disabled={submitting}
      >
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Video className="size-4" />
        )}
        Create room
      </Button>
    </form>
  )
}
