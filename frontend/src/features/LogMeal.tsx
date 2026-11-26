import { AnimatePresence, motion } from 'framer-motion'
import { Camera, ChevronDown, Mic, MicOff, Plus, Sparkles, Wand2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { MacroTiles } from '@/components/ui/macro-bar'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { useToast } from '@/components/ui/toast'
import { api } from '@/lib/api'
import type { Analysis, MealType } from '@/lib/types'
import { cn, num, shrinkImage } from '@/lib/utils'
import { ItemCard } from './ItemCard'

const EXAMPLES = ['2 phulka, 1 katori dal tadka and aloo gobi', 'masala dosa with sambar and coconut chutney', '1 plate poha and a cup of chai', 'paneer butter masala with 2 butter naan']
const MEALS: { v: MealType | ''; l: string }[] = [{ v: '', l: 'Auto' }, { v: 'breakfast', l: 'Breakfast' }, { v: 'lunch', l: 'Lunch' }, { v: 'snack', l: 'Snack' }, { v: 'dinner', l: 'Dinner' }]

type SpeechCtor = new () => { lang: string; interimResults: boolean; start(): void; stop(): void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onerror: (e: { error: string }) => void; onend: () => void }

export function LogMeal({ phone, onSaved }: { phone: string; onSaved: () => void }) {
  const toast = useToast()
  const [text, setText] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [mealType, setMealType] = useState<MealType | ''>('')
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [listening, setListening] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [addName, setAddName] = useState('')
  const [addGrams, setAddGrams] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const Speech = (window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: SpeechCtor }).webkitSpeechRecognition

  async function analyze() {
    if (!text.trim() && !image) return setError('Type a meal, add a photo, or speak.')
    setBusy(true); setError(''); setAnalysis(null)
    try {
      const a = await api.analyze(phone, { text: text.trim() || null, imageBase64: image, imageMimeType: image ? 'image/jpeg' : null, mealType: mealType || null })
      if (a.notFood) setError(a.message || "That doesn't look like food.")
      else setAnalysis(a)
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  async function fix(action: string, itemId: string | null, extra: Record<string, unknown> = {}) {
    if (!analysis) return
    try { setAnalysis(await api.fix(phone, { analysisId: analysis.analysisId, action, itemId, ...extra })) }
    catch (e) { toast((e as Error).message, 'err') }
  }

  async function save() {
    if (!analysis) return
    setSaving(true)
    try {
      const { meal } = await api.confirm(phone, analysis.analysisId, mealType || null)
      toast(`Saved ${meal.mealType} · ${num(meal.totals.energy_kcal)} kcal`)
      setAnalysis(null); setText(''); setImage(null); onSaved()
    } catch (e) { toast((e as Error).message, 'err') }
    setSaving(false)
  }

  function speak() {
    if (!Speech) return
    const rec = new Speech()
    rec.lang = 'en-IN'; rec.interimResults = false
    rec.onresult = (e) => setText((t) => `${t} ${e.results[0][0].transcript}`.trim())
    rec.onerror = (e) => toast(`Speech error: ${e.error}`, 'err')
    rec.onend = () => setListening(false)
    setListening(true); rec.start()
  }

  return (
    <div className="space-y-5">
      <SpotlightCard className="p-0">
        <div className="p-5 pb-3">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted"><Wand2 className="h-4 w-4 text-protein" />Describe your meal, snap a photo, or just say it</div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) analyze() }}
            placeholder="e.g. 2 phulka, 1 katori dal tadka and aloo gobi"
            rows={3}
            className="w-full resize-none bg-transparent text-lg placeholder:text-muted/60"
          />
          <AnimatePresence>
            {image && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative mt-2 inline-block">
                <img src={`data:image/jpeg;base64,${image}`} alt="Meal" className="h-36 rounded-xl border border-line object-cover" />
                <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full border border-line bg-surface-2 text-muted hover:text-fg" aria-label="Remove photo"><X className="h-4 w-4" /></button>
              </motion.div>
            )}
          </AnimatePresence>
          {!text && !image && (
            <div className="mt-2 flex gap-1.5 overflow-x-auto scrollbar-none">
              {EXAMPLES.map((ex) => (
                <button key={ex} onClick={() => setText(ex)} className="shrink-0 rounded-full border border-line bg-surface-2/60 px-3 py-1 text-xs text-muted transition-colors hover:border-protein/40 hover:text-fg">{ex}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImage(await shrinkImage(f)); e.target.value = '' }} />
          <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()}><Camera className="h-4 w-4" />Photo</Button>
          <Button variant="ghost" size="sm" onClick={speak} disabled={!Speech || listening} title={Speech ? 'Speak (on-device speech-to-text)' : 'Speech-to-text not supported in this browser'}>
            {listening ? <><Mic className="h-4 w-4 animate-pulse text-red-400" />Listening…</> : Speech ? <><Mic className="h-4 w-4" />Speak</> : <><MicOff className="h-4 w-4" />No mic</>}
          </Button>
          <div className="relative">
            <select value={mealType} onChange={(e) => setMealType(e.target.value as MealType | '')} className="h-8 appearance-none rounded-xl bg-transparent pr-7 pl-3 text-xs text-muted hover:bg-surface-2 hover:text-fg">
              {MEALS.map((m) => <option key={m.v} value={m.v}>{m.v ? m.l : 'Meal: auto'}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute top-2 right-2 h-4 w-4 text-muted" />
          </div>
          <ShimmerButton className="ml-auto h-10 px-5 text-sm" onClick={analyze} loading={busy}>
            {!busy && <Sparkles className="h-4 w-4" />}{busy ? 'Analyzing…' : 'Analyze'}
          </ShimmerButton>
        </div>
      </SpotlightCard>

      {error && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</motion.div>}

      {busy && <SkeletonResult />}

      <AnimatePresence>
        {analysis && (
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
            <div className="flex items-end justify-between">
              <div>
                {analysis.transcript && <p className="text-xs text-muted">Heard: “{analysis.transcript}”</p>}
                <h2 className="text-xl font-semibold">Is this correct?</h2>
                {analysis.needsReview && <p className="text-xs text-amber-300">Items with an amber border need a quick check.</p>}
              </div>
              <Button size="sm" variant="ghost" onClick={() => setAdding(!adding)}><Plus className="h-4 w-4" />Add item</Button>
            </div>
            <AnimatePresence initial={false}>
              {adding && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <form
                    className="flex gap-2 rounded-2xl border border-line bg-surface-2/40 p-3"
                    onSubmit={async (e) => { e.preventDefault(); if (!addName.trim()) return; await fix('add', null, { correctedName: addName.trim(), grams: addGrams || null }); setAddName(''); setAddGrams(0); setAdding(false) }}
                  >
                    <input autoFocus value={addName} onChange={(e) => setAddName(e.target.value)} placeholder="Dish you missed, e.g. 1 glass chaas" className="h-10 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-sm focus:border-protein/60" />
                    <input type="number" min={0} value={addGrams || ''} onChange={(e) => setAddGrams(+e.target.value)} placeholder="grams" className="h-10 w-24 rounded-xl border border-line bg-surface-2 px-3 text-sm focus:border-protein/60" />
                    <Button type="submit" variant="primary">Add</Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence mode="popLayout">
              {analysis.items.map((i) => <ItemCard key={i.itemId} item={i} phone={phone} dbEnabled={analysis.databaseEnabled !== false} onFix={fix} />)}
            </AnimatePresence>

            <SpotlightCard glow="rgba(245,158,11,.10)">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold">Meal total</span>
                <span className="text-2xl font-bold tabular-nums text-kcal">{num(analysis.totals.energy_kcal)} <span className="text-sm font-medium text-muted">kcal</span></span>
              </div>
              <MacroTiles n={analysis.totals} />
              <NutrientDetails n={analysis.totals} />
              {analysis.warnings.length > 0 && <p className="mt-3 text-xs text-muted">{analysis.warnings.join(' · ')}</p>}
              {analysis.databaseEnabled === false && <p className="mt-2 text-xs text-muted">Food database is off, so all nutrients are AI estimates.</p>}
              <ShimmerButton className="mt-4 w-full" onClick={save} loading={saving}>Looks right · save meal</ShimmerButton>
            </SpotlightCard>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}

const SHOW: [string, string, string][] = [['fibre_g', 'Fibre', 'g'], ['freesugar_g', 'Free sugar', 'g'], ['sodium_mg', 'Sodium', 'mg'], ['potassium_mg', 'Potassium', 'mg'], ['calcium_mg', 'Calcium', 'mg'], ['iron_mg', 'Iron', 'mg'], ['vita_ug', 'Vitamin A', 'µg'], ['vitc_mg', 'Vitamin C', 'mg'], ['folate_ug', 'Folate', 'µg'], ['vitb12_ug', 'Vitamin B12', 'µg']]

function NutrientDetails({ n }: { n: Record<string, number | null | undefined> }) {
  const [open, setOpen] = useState(false)
  const rows = SHOW.filter(([k]) => n[k] != null)
  if (!rows.length) return null
  return (
    <div className="mt-3">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />All nutrients
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
              {rows.map(([k, l, u]) => (
                <div key={k} className="flex justify-between border-b border-line/60 py-1"><span className="text-muted">{l}</span><span className="tabular-nums">{num(n[k], 1)} {u}</span></div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SkeletonResult() {
  return (
    <div className="space-y-3">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-line bg-surface/60 p-4">
          <div className="h-4 w-40 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-3 w-24 animate-pulse rounded bg-surface-2" />
          <div className="mt-4 grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((j) => <div key={j} className="h-12 animate-pulse rounded-xl bg-surface-2" />)}</div>
        </div>
      ))}
    </div>
  )
}
