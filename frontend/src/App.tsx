import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Database, Settings2, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AnimatedTabs } from '@/components/ui/animated-tabs'
import { AuroraBackground } from '@/components/ui/aurora-background'
import { Button } from '@/components/ui/button'
import { ToastProvider } from '@/components/ui/toast'
import { Diary, type Goals } from '@/features/Diary'
import { LogMeal } from '@/features/LogMeal'
import { ReviewQueue } from '@/features/ReviewQueue'
import { api } from '@/lib/api'
import { store } from '@/lib/utils'

type View = 'log' | 'diary' | 'review'
const DEFAULT_GOALS: Goals = { kcal: 2000, protein: 60, fat: 65, fibre: 30 }

export default function App() {
  const [view, setView] = useState<View>('log')
  const [phone, setPhone] = useState(() => store.get('ct.phone', '9876543210'))
  const [goals, setGoals] = useState<Goals>(() => store.get('ct.goals', DEFAULT_GOALS))
  const [settings, setSettings] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [health, setHealth] = useState<{ hasKey: boolean; useDatabase: boolean } | null>(null)

  useEffect(() => { store.set('ct.phone', phone) }, [phone])
  useEffect(() => { store.set('ct.goals', goals) }, [goals])
  useEffect(() => { api.health().then(setHealth).catch(() => setHealth(null)) }, [])

  return (
    <ToastProvider>
      <AuroraBackground />
      <div className="mx-auto max-w-3xl px-4 pt-6 pb-24 sm:pt-10">
        <header className="mb-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="./favicon.svg" alt="" className="h-9 w-9 sm:h-10 sm:w-10" />
            <div>
              <h1 className="text-lg leading-tight font-semibold tracking-tight whitespace-nowrap">Calories Tracker</h1>
              <p className="hidden text-xs text-muted sm:block">AI meal logging for Indian food</p>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <AnimatedTabs<View>
              value={view}
              onChange={setView}
              tabs={[
                { id: 'log', label: 'Log meal', icon: Sparkles },
                { id: 'diary', label: 'Diary', icon: BookOpen },
                { id: 'review', label: 'Review', icon: ShieldCheck },
              ]}
            />
            <Button size="icon" variant="ghost" onClick={() => setSettings(true)} aria-label="Settings"><Settings2 className="h-5 w-5" /></Button>
          </div>
        </header>

        {view === 'log' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="bg-gradient-to-br from-white via-white to-white/50 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              What did you eat?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              AI spots the dishes and portions. Nutrients come from the INDB Indian food database (1,014 dishes), and you confirm before anything is saved.
            </p>
            {health && (
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${health.hasKey ? 'border-emerald-500/20 text-emerald-300' : 'border-amber-500/20 text-amber-300'}`}>
                  <Sparkles className="h-3 w-3" />{health.hasKey ? 'AI connected' : 'AI key missing on server'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-muted">
                  <Database className="h-3 w-3" />Food database {health.useDatabase ? 'on' : 'off'}
                </span>
              </div>
            )}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.main key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            {view === 'log' && <LogMeal phone={phone} onSaved={() => setRefreshKey((k) => k + 1)} />}
            {view === 'diary' && <Diary phone={phone} goals={goals} refreshKey={refreshKey} />}
            {view === 'review' && <ReviewQueue />}
          </motion.main>
        </AnimatePresence>

        <footer className="mt-16 text-center text-xs text-muted">
          Photos are never stored · meals auto-delete after 30 days ·{' '}
          <a className="underline-offset-2 hover:text-fg hover:underline" href="https://github.com/Sunay4826/Calories_Tracker">Source on GitHub</a>
        </footer>
      </div>

      <AnimatePresence>
        {settings && (
          <motion.div className="fixed inset-0 z-40 grid place-items-end bg-black/60 backdrop-blur-sm sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSettings(false)}>
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              className="w-full max-w-md rounded-t-3xl border border-line bg-surface p-6 sm:rounded-3xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Settings</h3>
                <Button size="icon" variant="ghost" onClick={() => setSettings(false)} aria-label="Close"><X className="h-5 w-5" /></Button>
              </div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-muted"><UserRound className="h-3.5 w-3.5" />Demo user (phone number)</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} inputMode="numeric" className="mb-1 h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm focus:border-protein/60" />
              <p className="mb-5 text-xs text-muted">Each number is a separate user with its own diary and remembered portion sizes.</p>
              <p className="mb-2 text-xs text-muted">Daily goals</p>
              <div className="grid grid-cols-2 gap-3">
                {([['kcal', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['fat', 'Fat (g)'], ['fibre', 'Fibre (g)']] as const).map(([k, l]) => (
                  <label key={k} className="text-xs text-muted">{l}
                    <input type="number" min={0} value={goals[k]} onChange={(e) => setGoals({ ...goals, [k]: +e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-fg focus:border-protein/60" />
                  </label>
                ))}
              </div>
              <Button variant="primary" className="mt-6 w-full" onClick={() => setSettings(false)}>Done</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastProvider>
  )
}
