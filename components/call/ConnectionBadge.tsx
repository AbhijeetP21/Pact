import { cn } from '@/lib/utils'
import styles from './call.module.css'

const STATE_STYLES: Record<
  RTCPeerConnectionState,
  { tone: string; label: string; pulse?: boolean }
> = {
  new: { tone: 'text-amber-300', label: 'Connecting', pulse: true },
  connecting: { tone: 'text-amber-300', label: 'Connecting', pulse: true },
  connected: { tone: 'text-emerald-400', label: 'Connected' },
  disconnected: { tone: 'text-amber-300', label: 'Reconnecting', pulse: true },
  failed: { tone: 'text-red-400', label: 'Connection lost' },
  closed: { tone: 'text-red-400', label: 'Disconnected' },
}

/**
 * A peer's connection, shown only when something needs attention: a dot and
 * a word ("Reconnecting") over the tile. A healthy connection shows nothing,
 * so tiles stay clean.
 */
export function ConnectionBadge({
  state,
  compact = false,
  className,
}: {
  state: RTCPeerConnectionState
  compact?: boolean
  className?: string
}) {
  if (state === 'connected') return null
  const { tone, label, pulse } = STATE_STYLES[state] ?? STATE_STYLES.new

  return (
    <span
      role="status"
      className={cn(
        'flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 font-medium text-white backdrop-blur',
        compact ? 'text-xs' : 'text-[0.8125rem]',
        className,
      )}
    >
      <span className={cn(pulse ? styles.dotPulse : styles.dot, tone)} aria-hidden="true" />
      {label}
    </span>
  )
}
