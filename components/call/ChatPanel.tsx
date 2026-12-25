'use client'

import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, Send, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { compressImage } from '@/lib/chat/image'
import type { ChatImage, ChatMessage } from '@/types'
import styles from './call.module.css'

/** Messages from one person this close together share a single name line. */
const GROUP_WINDOW_MS = 3 * 60 * 1000
/** How near the bottom (px) still counts as "reading the latest". */
const STICK_TO_BOTTOM_PX = 240

function formatTime(at: number): string {
  return new Date(at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Ephemeral in-call chat. Messages ride the room's broadcast channel and live
 * only in component state: nothing is stored, and everything is gone when the
 * call ends. An image (pasted, or picked with the image button) is compressed
 * on the device and sent as one attachment per message.
 *
 * Wide screens dock it beside the video; smaller screens open it over the
 * call. Escape closes it, and focus returns to where it was.
 */
export function ChatPanel({
  open,
  onClose,
  messages,
  selfPeerId,
  onSend,
}: {
  open: boolean
  onClose: () => void
  messages: ChatMessage[]
  selfPeerId: string
  onSend: (text: string, image?: ChatImage) => void
}) {
  const [text, setText] = useState('')
  const [stagedImage, setStagedImage] = useState<ChatImage | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<ChatImage | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const lightboxCloseRef = useRef<HTMLButtonElement>(null)
  const firstScrollRef = useRef(true)

  // On open: put the cursor in the box (mouse and keyboard users only; on a
  // phone that would pop the keyboard over the messages). On close: hand
  // focus back to whatever had it, usually the chat button.
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus()
    firstScrollRef.current = true
    return () => {
      if (previous && document.contains(previous)) previous.focus()
    }
  }, [open])

  // Follow new messages, but only if the reader is already at the bottom (or
  // just sent one): someone scrolling back shouldn't be yanked down.
  const lastMessage = messages[messages.length - 1]
  useEffect(() => {
    const list = listRef.current
    if (!open || !list) return
    const nearBottom =
      list.scrollHeight - list.scrollTop - list.clientHeight < STICK_TO_BOTTOM_PX
    const mine = lastMessage?.from === selfPeerId
    if (firstScrollRef.current || nearBottom || mine) {
      list.scrollTo({
        top: list.scrollHeight,
        behavior: firstScrollRef.current || prefersReducedMotion() ? 'auto' : 'smooth',
      })
    }
    firstScrollRef.current = false
  }, [open, lastMessage, selfPeerId])

  // Escape closes the image first, then the chat.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (lightbox) setLightbox(null)
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, lightbox, onClose])

  useEffect(() => {
    if (lightbox) lightboxCloseRef.current?.focus()
  }, [lightbox])

  if (!open) return null

  async function stageImage(file: Blob) {
    setImageError(null)
    setPreparing(true)
    try {
      setStagedImage(await compressImage(file))
    } catch {
      setImageError("That image couldn't be sent. Try a smaller one or a screenshot.")
    } finally {
      setPreparing(false)
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (!item.type.startsWith('image/')) continue
      const file = item.getAsFile()
      if (!file) continue
      // An image: take over from the default, which would paste nothing useful.
      e.preventDefault()
      void stageImage(file)
      return
    }
  }

  function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Clear it so picking the same file again still fires a change.
    e.target.value = ''
    if (file) void stageImage(file)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = text.trim()
    if ((!trimmed && !stagedImage) || preparing) return
    onSend(trimmed, stagedImage ?? undefined)
    setText('')
    setStagedImage(null)
    setImageError(null)
    inputRef.current?.focus()
  }

  const canSend = Boolean(text.trim() || stagedImage) && !preparing

  return (
    <>
      <aside
        aria-label="Chat"
        className={cn(
          // Over the call on small screens; docked beside it from lg up.
          'fixed inset-0 z-40 flex flex-col bg-background lg:static lg:inset-auto lg:z-auto lg:w-[22rem] lg:shrink-0 lg:border-l',
          styles.chatIn,
        )}
      >
        <header className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
          <h2 className="text-lg font-bold">Chat</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            title="Close chat (Esc)"
            className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div
          ref={listRef}
          role="log"
          aria-label="Messages"
          className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-4"
        >
          {messages.length === 0 ? (
            <div className="grid h-full place-content-center gap-1.5 px-4 text-center">
              <p className="text-base font-semibold">No messages yet</p>
              <p className="text-[0.9375rem] text-muted-foreground">
                Say hello. Messages are only for this call and disappear when
                it ends.
              </p>
            </div>
          ) : (
            <ol className="grid min-w-0 gap-1">
              {messages.map((m, i) => {
                const mine = m.from === selfPeerId
                const prev = messages[i - 1]
                const startsGroup =
                  !prev || prev.from !== m.from || m.at - prev.at > GROUP_WINDOW_MS
                return (
                  <li
                    key={m.id}
                    className={cn(
                      'flex min-w-0 flex-col gap-1',
                      mine ? 'items-end' : 'items-start',
                      startsGroup && i > 0 && 'mt-3',
                      styles.messageIn,
                    )}
                  >
                    {startsGroup && (
                      <p className="flex min-w-0 max-w-full items-baseline gap-2 px-1 text-[0.8125rem]">
                        <span className="truncate font-semibold">
                          {mine ? 'You' : m.displayName}
                        </span>
                        <time
                          dateTime={new Date(m.at).toISOString()}
                          className="shrink-0 text-muted-foreground"
                        >
                          {formatTime(m.at)}
                        </time>
                      </p>
                    )}

                    {m.image && (
                      <button
                        type="button"
                        onClick={() => setLightbox(m.image!)}
                        aria-label={`Open image from ${mine ? 'you' : m.displayName} full size`}
                        className="block max-w-[85%] overflow-hidden rounded-2xl border bg-card"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.image.src}
                          width={m.image.width}
                          height={m.image.height}
                          alt=""
                          className="max-h-56 w-auto object-contain"
                        />
                      </button>
                    )}

                    {m.text && (
                      <p
                        className={cn(
                          'max-w-[85%] whitespace-pre-wrap rounded-2xl [overflow-wrap:anywhere] px-3.5 py-2 text-[0.9375rem] leading-snug',
                          mine
                            ? 'rounded-br-md bg-primary text-primary-foreground'
                            : 'rounded-bl-md bg-card text-foreground',
                        )}
                      >
                        {m.text}
                      </p>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        {/* The image about to be sent, or why it can't be. */}
        {(stagedImage || preparing || imageError) && (
          <div className="border-t px-4 py-3" aria-live="polite">
            {preparing ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Preparing the image…
              </p>
            ) : imageError ? (
              <p className="text-sm text-red-300">{imageError}</p>
            ) : stagedImage ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stagedImage.src}
                  alt="Image to send"
                  className="max-h-24 w-auto rounded-xl border object-contain"
                />
                <button
                  type="button"
                  onClick={() => setStagedImage(null)}
                  aria-label="Remove the image"
                  className="absolute -right-3 -top-3 flex size-8 items-center justify-center rounded-full border bg-background text-muted-foreground shadow transition-colors hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        )}

        <form
          onSubmit={submit}
          className="flex items-center gap-2 border-t px-3 pt-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePick}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={preparing}
            aria-label="Add an image"
            title="Add an image (or paste one)"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <ImagePlus className="size-5" aria-hidden="true" />
          </button>
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={handlePaste}
            placeholder="Message everyone"
            aria-label="Message everyone in the call"
            maxLength={2000}
            autoComplete="off"
            enterKeyHint="send"
            // 16px: smaller text makes iOS Safari zoom the page on focus.
            className="h-11 min-w-0 flex-1 rounded-full border border-input bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-[var(--violet)] focus-visible:ring-2 focus-visible:ring-[var(--violet)]/40"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send"
            title="Send"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[background-color,opacity,transform] duration-150 hover:bg-[var(--violet-hover)] active:scale-95 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Send className="size-5" aria-hidden="true" />
          </button>
        </form>
      </aside>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image, full size"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close image"
            className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightbox.src}
            width={lightbox.width}
            height={lightbox.height}
            alt="Shared image, full size"
            onClick={(e) => e.stopPropagation()}
            className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </>
  )
}
