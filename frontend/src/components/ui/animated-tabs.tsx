import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Tab<T extends string> { id: T; label: string; icon: LucideIcon }

/** Segmented control with a sliding pill (animated-tabs pattern from 21st.dev). */
export function AnimatedTabs<T extends string>({ tabs, value, onChange }: { tabs: Tab<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-2xl border border-line bg-surface/70 p-1 backdrop-blur-xl">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          aria-label={label}
          onClick={() => onChange(id)}
          className={cn('relative flex items-center gap-2 rounded-xl px-3 py-2 sm:px-4 text-sm font-medium transition-colors', value === id ? 'text-bg' : 'text-muted hover:text-fg')}
        >
          {value === id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-xl bg-fg" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
          <Icon className="relative h-4 w-4" />
          <span className="relative hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}
