'use client'

import { useRef, useSyncExternalStore } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

import { cn } from '@/lib/utils'
import { readThemeChoice, setThemeChoice, THEME_EVENT, THEME_KEY, type ThemeChoice } from '@/lib/theme'

const OPTIONS: Array<{ value: ThemeChoice; label: string; Icon: typeof Sun }> = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
]

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) onChange()
  }
  window.addEventListener(THEME_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(THEME_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/**
 * System / Light / Dark choice as a radio group. Arrow keys move the choice,
 * as in any radio group. Several pickers on one page stay in sync.
 * `labels` shows the words next to the icons; without it they are screen-reader only.
 */
export function ThemePicker({ labels = false, className }: { labels?: boolean; className?: string }) {
  const choice = useSyncExternalStore(subscribe, readThemeChoice, () => 'system' as ThemeChoice)
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (index + step + OPTIONS.length) % OPTIONS.length
    setThemeChoice(OPTIONS[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-foreground/15 bg-foreground/[0.04] p-0.5',
        className,
      )}
    >
      {OPTIONS.map(({ value, label, Icon }, i) => {
        const checked = choice === value
        return (
          <button
            key={value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={labels ? undefined : label}
            title={labels ? undefined : label}
            tabIndex={checked ? 0 : -1}
            onClick={() => setThemeChoice(value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full text-[0.9375rem] font-medium text-muted-foreground outline-none',
              'transition-[background-color,color,transform] duration-150 ease-out active:scale-95 motion-reduce:transition-none',
              'focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground',
              labels ? 'px-3' : 'px-0',
              checked &&
                'bg-foreground text-background [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-background',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {labels && <span>{label}</span>}
          </button>
        )
      })}
    </div>
  )
}
