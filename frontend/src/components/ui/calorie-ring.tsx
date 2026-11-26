import { motion } from 'framer-motion'
import { NumberTicker } from './number-ticker'

/** Radial progress ring for calories eaten vs. goal; turns amber/red past the goal. */
export function CalorieRing({ value, goal, size = 200, label = 'kcal eaten' }: { value: number; goal: number; size?: number; label?: string }) {
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = goal > 0 ? Math.min(value / goal, 1) : 0
  const over = value > goal
  const left = Math.max(goal - value, 0)
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={over ? '#f87171' : '#34d399'} />
            <stop offset="100%" stopColor={over ? '#f59e0b' : '#a3e635'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1f1f2b" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ring)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: 'drop-shadow(0 0 10px rgba(52,211,153,.35))' }}
        />
      </svg>
      <div className="absolute text-center">
        <NumberTicker value={Math.round(value)} className="block text-4xl font-bold tabular-nums tracking-tight" />
        <div className="text-xs text-muted">{label}</div>
        <div className={over ? 'mt-1 text-xs font-medium text-red-300' : 'mt-1 text-xs font-medium text-protein'}>
          {over ? `${Math.round(value - goal)} over goal` : `${Math.round(left)} left of ${goal}`}
        </div>
      </div>
    </div>
  )
}
