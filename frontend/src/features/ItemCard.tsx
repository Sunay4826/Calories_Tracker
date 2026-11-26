import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, Info, Pencil, Replace, Search, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MacroTiles } from '@/components/ui/macro-bar'
import { api } from '@/lib/api'
import type { Item, SearchResult } from '@/lib/types'
import { cn, num } from '@/lib/utils'

type FixFn = (action: string, itemId: string | null, extra?: Record<string, unknown>) => Promise<void>

export function ItemCard({ item, phone, dbEnabled, onFix }: { item: Item; phone: string; dbEnabled: boolean; onFix: FixFn }) {
  const [panel, setPanel] = useState<null | 'amount' | 'replace'>(null)
  const isDb = item.source === 'database'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={cn('rounded-2xl border bg-surface-2/40 p-4', item.needsReview ? 'border-amber-500/40 shadow-[0_0_0_1px_rgba(245,158,11,.15)]' : 'border-line')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold capitalize">{item.name}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {item.name !== item.aiName && <>AI saw “{item.aiName}” · </>}
            {num(item.quantity, 1)} {item.unit} · {num(item.grams)} g{item.gramsSource === 'your_usual' && ' (your usual)'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-1">
          {isDb ? <Badge tone="ok"><Check className="h-3 w-3" />Verified · {item.match?.dataSource}</Badge> : <Badge tone="warn"><Sparkles className="h-3 w-3" />AI estimate</Badge>}
          {item.edited && <Badge tone="info">edited</Badge>}
        </div>
      </div>

      {item.reviewMessages.map((m) => (
        <p key={m} className="mt-2 flex items-start gap-1.5 text-xs text-amber-300"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{m}</p>
      ))}
      {item.note && <p className="mt-2 flex items-start gap-1.5 text-xs text-muted"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{item.note}</p>}

      <div className="mt-3"><MacroTiles n={item.nutrients} /></div>
      {item.aiEstimate && (
        <p className="mt-2 text-xs text-muted">AI thinks {num(item.aiEstimate.energy_kcal)} kcal · database says {num(item.nutrients.energy_kcal)} kcal</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Button size="sm" variant="ghost" onClick={() => setPanel(panel === 'amount' ? null : 'amount')}><Pencil className="h-3.5 w-3.5" />Amount</Button>
        <Button size="sm" variant="ghost" onClick={() => setPanel(panel === 'replace' ? null : 'replace')}><Replace className="h-3.5 w-3.5" />Not this?</Button>
        {item.aiEstimate && <Button size="sm" variant="ghost" onClick={() => onFix('use_estimate', item.itemId)}><Sparkles className="h-3.5 w-3.5" />Use AI estimate</Button>}
        <Button size="sm" variant="danger" onClick={() => onFix('remove', item.itemId)}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
      </div>

      <AnimatePresence initial={false}>
        {panel && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-3 rounded-xl border border-line bg-bg/60 p-3">
              {panel === 'amount' ? <AmountPanel item={item} onFix={onFix} /> : <ReplacePanel item={item} phone={phone} dbEnabled={dbEnabled} onFix={onFix} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const field = 'h-10 rounded-xl border border-line bg-surface-2 px-3 text-sm focus:border-protein/60'

function AmountPanel({ item, onFix }: { item: Item; onFix: FixFn }) {
  const [qty, setQty] = useState(item.quantity)
  const [unit, setUnit] = useState(item.unit)
  return (
    <>
      <div className="flex gap-2">
        <input type="number" step={0.5} min={0.5} value={qty} onChange={(e) => setQty(+e.target.value)} className={cn(field, 'w-24')} />
        <select value={unit} onChange={(e) => setUnit(e.target.value)} className={cn(field, 'flex-1')}>
          {item.unitOptions.map((o) => <option key={o.unit} value={o.unit}>{o.unit} ({num(o.gramsPerUnit)} g{o.yours ? ', yours' : ''})</option>)}
        </select>
        <Button size="md" variant="primary" onClick={() => onFix('set_amount', item.itemId, { quantity: qty, unit })}>Save</Button>
      </div>
      <p className="mt-2 text-xs text-muted">Your portion size is remembered for next time (only for you).</p>
    </>
  )
}

function ReplacePanel({ item, phone, dbEnabled, onFix }: { item: Item; phone: string; dbEnabled: boolean; onFix: FixFn }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (q.trim().length < 2 || !dbEnabled) return setResults([])
    timer.current = window.setTimeout(() => api.search(phone, q).then((d) => setResults(d.results)).catch(() => setResults([])), 250)
  }, [q, phone, dbEnabled])

  return (
    <>
      {item.alternatives.length > 0 && (
        <div className="mb-3">
          <p className="mb-1.5 text-xs text-muted">Maybe one of these?</p>
          <div className="flex flex-wrap gap-1.5">
            {item.alternatives.map((a) => <Chip key={a.foodCode} onClick={() => onFix('replace', item.itemId, { foodCode: a.foodCode })}>{a.foodName}</Chip>)}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type the right dish, e.g. methi thepla" className={cn(field, 'w-full pl-9')} />
        </div>
        <Button variant="primary" disabled={!q.trim()} onClick={() => onFix('replace', item.itemId, { correctedName: q.trim() })}>Fix</Button>
      </div>
      {results.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {results.map((r) => (
            <Chip key={r.foodCode} onClick={() => onFix('replace', item.itemId, { foodCode: r.foodCode })}>
              {r.foodName} <span className="text-muted">· {num(r.kcalPer100g)} kcal/100g{r.quality === 'suspect' ? ' ⚠' : ''}</span>
            </Chip>
          ))}
        </div>
      )}
    </>
  )
}

export function Chip({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs transition-colors hover:border-protein/50 hover:text-protein">
      {children}
    </button>
  )
}
