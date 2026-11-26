import { motion } from 'framer-motion'
import { CalendarDays, Coffee, Cookie, Moon, Sun, Trash2, UtensilsCrossed } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CalorieRing } from '@/components/ui/calorie-ring'
import { MacroBar } from '@/components/ui/macro-bar'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { useToast } from '@/components/ui/toast'
import { api } from '@/lib/api'
import type { DiaryDay, MealType } from '@/lib/types'
import { num, todayIST } from '@/lib/utils'

const ICON: Record<MealType, typeof Sun> = { breakfast: Coffee, lunch: Sun, snack: Cookie, dinner: Moon }

export interface Goals { kcal: number; protein: number; fat: number; fibre: number }

export function Diary({ phone, goals, refreshKey }: { phone: string; goals: Goals; refreshKey: number }) {
  const toast = useToast()
  const [date, setDate] = useState(todayIST())
  const [days, setDays] = useState(1)
  const [data, setData] = useState<DiaryDay[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try { setData((await api.history(phone, date, days)).days) } catch (e) { setError((e as Error).message); setData([]) }
  }, [phone, date, days])

  useEffect(() => { load() }, [load, refreshKey])

  const today = data?.find((d) => d.date === date) ?? data?.[0]
  const t = today?.totals ?? {}

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface/70 px-3">
          <CalendarDays className="h-4 w-4 text-muted" />
          <input type="date" value={date} max={todayIST()} onChange={(e) => setDate(e.target.value)} className="h-10 bg-transparent text-sm [color-scheme:dark]" />
        </div>
        <div className="inline-flex rounded-xl border border-line bg-surface/70 p-1">
          {[1, 7, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${days === d ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}>{d === 1 ? 'Day' : `${d} days`}</button>
          ))}
        </div>
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}

      <SpotlightCard>
        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="mx-auto"><CalorieRing value={t.energy_kcal ?? 0} goal={goals.kcal} /></div>
        <div className="space-y-4">
          <MacroBar label="Protein" value={t.protein_g} goal={goals.protein} kind="protein" />
          <MacroBar label="Fat" value={t.fat_g} goal={goals.fat} kind="fat" />
          <MacroBar label="Fibre" value={t.fibre_g} goal={goals.fibre} kind="fibre" />
          <div className="flex gap-4 pt-1 text-xs text-muted">
            <span>Sugar <b className="text-fg tabular-nums">{num(t.freesugar_g)} g</b></span>
            <span>Sodium <b className="text-fg tabular-nums">{num(t.sodium_mg)} mg</b></span>
          </div>
        </div>
        </div>
      </SpotlightCard>

      {data === null ? (
        <div className="h-24 animate-pulse rounded-2xl bg-surface/60" />
      ) : data.every((d) => !d.meals.length) ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-line py-14 text-center">
          <UtensilsCrossed className="mb-3 h-8 w-8 text-muted" />
          <p className="font-medium">No meals logged {days === 1 ? 'this day' : 'in this range'}</p>
          <p className="text-sm text-muted">Head to “Log meal” and add your first one.</p>
        </div>
      ) : (
        data.map((day) => (
          <section key={day.date}>
            {days > 1 && (
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h3 className="text-sm font-semibold">{new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</h3>
                <span className="text-xs text-muted tabular-nums">{num(day.totals.energy_kcal)} kcal</span>
              </div>
            )}
            <div className="space-y-2">
              {day.meals.map((m, i) => {
                const Icon = ICON[m.mealType] ?? UtensilsCrossed
                return (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="group flex items-center gap-3 rounded-2xl border border-line bg-surface/70 p-3 backdrop-blur-xl">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2"><Icon className="h-5 w-5 text-protein" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium capitalize">{m.mealType}</div>
                      <div className="truncate text-xs text-muted">{m.items.map((x) => x.name).join(', ')}</div>
                    </div>
                    <div className="text-right"><div className="font-semibold tabular-nums text-kcal">{num(m.totals.energy_kcal)}</div><div className="text-[11px] text-muted">kcal</div></div>
                    <Button size="icon" variant="danger" className="opacity-60 group-hover:opacity-100" aria-label="Delete meal"
                      onClick={async () => { await api.deleteMeal(phone, m.id); toast('Meal deleted'); load() }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </motion.div>
                )
              })}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
