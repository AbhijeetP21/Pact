/**
 * The live call screen stays dark whatever theme the reader picked: video
 * tiles and overlays are designed for a dark surround, as in most call apps.
 * The `dark` class here re-scopes the shadcn tokens for everything inside.
 */
export default function CallLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark min-h-dvh bg-background text-foreground" style={{ colorScheme: 'dark' }}>
      {children}
    </div>
  )
}
