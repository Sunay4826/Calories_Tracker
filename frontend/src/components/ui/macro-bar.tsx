import { motion } from 'framer-motion'
import { num } from '@/lib/utils'

const COLORS = { protein: '#34d399', carbs: '#60a5fa', fat: '#f472b6', fibre: '#a3e635' } as const

export function MacroBar({ label, value, goal, unit = 'g', kind }: { label: string; value: number | null | undefined; goal?: number; unit?: string; kind: keyof typeof COLORS }) {
  const pct = goal ? Math.min(((value ?? 0) / goal) * 100, 100) : 0
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="tabular-nums">
          <b className="text-sm font-semibold text-fg">{num(value, 1)}</b>
          <span className="text-muted">{goal ? ` / ${goal}` : ''} {unit}</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-2">
        <motion.div
          className="h-full rounded-full"
          style={{ background: COLORS[kind], boxShadow: `0 0 12px ${COLORS[kind]}66` }}
          initial={{ width: 0 }}
          animate={{ width: `${goal ? pct : 100}%` }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  )
}

/** Four compact macro tiles for one dish or meal. */
export function MacroTiles({ n }: { n: Record<string, number | null | undefined> }) {
  const tiles = [
    ['kcal', n.energy_kcal, 0, 'text-kcal'],
    ['protein', n.protein_g, 1, 'text-protein'],
    ['carbs', n.carb_g, 1, 'text-carb'],
    ['fat', n.fat_g, 1, 'text-fat'],
  ] as const
  return (
    <div className="grid grid-cols-4 gap-2">
      {tiles.map(([l, v, d, c]) => (
        <div key={l} className="rounded-xl bg-surface-2/70 px-2 py-2 text-center">
          <div className={`text-base font-semibold tabular-nums ${c}`}>{num(v, d)}</div>
          <div className="text-[11px] text-muted">{l === 'kcal' ? 'kcal' : `${l} g`}</div>
        </div>
      ))}
    </div>
  )
}
