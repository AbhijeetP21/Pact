'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'

type ImageStatus = 'none' | 'loading' | 'loaded' | 'error'

// Lets the fallback know whether the photo is showing, so the initials never
// sit underneath a loaded photo (they used to show through transparent or
// half-loaded images as a dark shade).
const AvatarContext = React.createContext<{
  status: ImageStatus
  setStatus: (status: ImageStatus) => void
}>({ status: 'none', setStatus: () => {} })

function Avatar({ className, ...props }: React.ComponentProps<'span'>) {
  const [status, setStatus] = React.useState<ImageStatus>('none')
  const value = React.useMemo(() => ({ status, setStatus }), [status])

  return (
    <AvatarContext.Provider value={value}>
      <span
        data-slot="avatar"
        className={cn(
          'relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full',
          className,
        )}
        {...props}
      />
    </AvatarContext.Provider>
  )
}

/**
 * Renders the avatar photo. Until it has loaded (or if it fails, or there is
 * no src) the sibling AvatarFallback shows instead.
 */
function AvatarImage({
  className,
  onError,
  onLoad,
  src,
  ...props
}: React.ComponentProps<'img'>) {
  const { status, setStatus } = React.useContext(AvatarContext)
  const ref = React.useRef<HTMLImageElement>(null)

  // Runs before the browser can fire the image's load event, and also catches
  // a photo that finished loading before React hydrated (cached images).
  React.useLayoutEffect(() => {
    if (!src) {
      setStatus('none')
      return
    }
    const img = ref.current
    // `complete` with no width means it already failed (e.g. a 404 before hydration).
    if (img?.complete) setStatus(img.naturalWidth > 0 ? 'loaded' : 'error')
    else setStatus('loading')
  }, [src, setStatus])

  if (!src || status === 'error') return null

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      data-slot="avatar-image"
      src={src}
      alt={props.alt ?? ''}
      // Google profile photos often refuse requests that carry a referrer.
      referrerPolicy="no-referrer"
      className={cn(
        'absolute inset-0 size-full object-cover',
        status !== 'loaded' && 'opacity-0',
        className,
      )}
      onLoad={(e) => {
        setStatus('loaded')
        onLoad?.(e)
      }}
      onError={(e) => {
        setStatus('error')
        onError?.(e)
      }}
      {...props}
    />
  )
}

function AvatarFallback({ className, ...props }: React.ComponentProps<'span'>) {
  const { status } = React.useContext(AvatarContext)
  if (status === 'loaded') return null

  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }
