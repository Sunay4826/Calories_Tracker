import { useRef, type HTMLAttributes, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

/** Card with a soft radial glow that follows the cursor (spotlight-card pattern from 21st.dev). */
export function SpotlightCard({ className, children, glow = 'rgba(52,211,153,.10)', ...props }: HTMLAttributes<HTMLDivElement> & { glow?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-line bg-surface/80 p-5 backdrop-blur-xl',
        'before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity hover:before:opacity-100',
        'before:bg-[radial-gradient(420px_circle_at_var(--x)_var(--y),var(--glow),transparent_70%)]',
        className,
      )}
      style={{ ['--glow' as string]: glow }}
      {...props}
    >
      <div className="relative">{children}</div>
    </div>
  )
}
