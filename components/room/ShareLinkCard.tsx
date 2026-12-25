'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function ShareLinkCard({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied to clipboard')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy automatically. Select and copy the link.')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        readOnly
        value={url}
        aria-label="Shareable room link"
        onFocus={(e) => e.currentTarget.select()}
        // 16px on phones (sub-16px focused inputs trigger iOS force-zoom, and
        // this one is select-on-focus); 15px mono on wider screens.
        className="h-12 font-mono text-base sm:text-[0.9375rem]"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={copy}
        aria-label="Copy link"
        className="size-12 shrink-0 active:scale-95 motion-reduce:active:scale-100"
      >
        {/* The icon swaps with a small pop when the link is copied. */}
        {copied ? (
          <Check className="size-5 text-primary motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-200" />
        ) : (
          <Copy className="size-5" />
        )}
      </Button>
    </div>
  )
}
