import { motion } from 'framer-motion'
import { ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { ReviewItem } from '@/lib/types'
import { num } from '@/lib/utils'

const STATES = ['pending', 'approved', 'rejected'] as const

export function ReviewQueue() {
  const [state, setState] = useState<(typeof STATES)[number]>('pending')
  const [items, setItems] = useState<ReviewItem[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError(''); setItems(null)
    try { setItems((await api.reviewQueue(state)).items) } catch (e) { setError((e as Error).message); setItems([]) }
  }, [state])
  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface/70 p-4 text-sm backdrop-blur-xl">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-protein" />
        <p className="text-muted">User corrections only change the shared food data after several users agree <b className="text-fg">and</b> a nutritionist approves them here, so fake corrections can't poison the database.</p>
      </div>
      <div className="inline-flex rounded-xl border border-line bg-surface/70 p-1">
        {STATES.map((s) => (
          <button key={s} onClick={() => setState(s)} className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${state === s ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}>{s}</button>
        ))}
      </div>
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
      {items === null ? <div className="h-24 animate-pulse rounded-2xl bg-surface/60" /> : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line py-12 text-center text-sm text-muted">Nothing {state} right now.</p>
      ) : items.map((r, i) => (
        <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-2xl border border-line bg-surface/70 p-4 backdrop-blur-xl">
          {r.type === 'alias' ? (
            <>
              <Badge tone="info">Name fix</Badge>
              <p className="mt-2 flex flex-wrap items-center gap-2 font-medium">“{r.aiName}” <ArrowRight className="h-4 w-4 text-muted" /> {r.foodName}</p>
              <p className="mt-1 text-xs text-muted">{r.supporters.length} of {r.usersWhoCorrected} users agree ({num(r.agreement * 100)}%)</p>
            </>
          ) : (
            <>
              <Badge tone="warn">Data check</Badge>
              <p className="mt-2 font-medium">{r.foodName}</p>
              <p className="mt-1 text-xs text-muted">Database {num(r.dbKcalPer100g)} kcal/100g vs AI {r.aiKcalSamples.map((v) => num(v)).join(', ')} · seen {r.count}×</p>
            </>
          )}
          {r.status === 'pending' ? (
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="primary" onClick={async () => { await api.decide(r.id, 'approve'); load() }}><Check className="h-3.5 w-3.5" />{r.type === 'alias' ? 'Approve' : 'DB value is wrong'}</Button>
              <Button size="sm" onClick={async () => { await api.decide(r.id, 'reject'); load() }}><X className="h-3.5 w-3.5" />{r.type === 'alias' ? 'Reject' : 'DB is fine'}</Button>
            </div>
          ) : <p className="mt-2 text-xs text-muted capitalize">{r.status} by {r.decidedBy}</p>}
        </motion.div>
      ))}
    </div>
  )
}
