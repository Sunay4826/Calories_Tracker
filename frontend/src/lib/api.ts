import type { Analysis, DiaryDay, Meal, MealType, ReviewItem, SearchResult } from './types'

/** Empty = same origin (FastAPI serves the app). Set VITE_API_URL when the UI is hosted separately. */
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

const tokens: Record<string, string> = {}

/** Demo deployments (FOOD_DEMO_LOGIN=true) hand out signed tokens; local dev mode accepts "dev-<phone>". */
async function token(phone: string, admin = false): Promise<string> {
  const key = admin ? 'admin' : `u${phone}`
  if (!(key in tokens)) {
    try {
      const r = await fetch(`${BASE}/api/demo/token?phone=${encodeURIComponent(phone)}${admin ? '&admin=true' : ''}`)
      tokens[key] = r.ok ? (await r.json()).token : admin ? 'dev-admin' : `dev-${phone}`
    } catch {
      tokens[key] = admin ? 'dev-admin' : `dev-${phone}`
    }
  }
  return tokens[key]
}

async function call<T>(path: string, phone: string, body: object | null, opts: { method?: string; admin?: boolean } = {}): Promise<T> {
  const method = opts.method ?? 'POST'
  const r = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token(phone, opts.admin)}` },
    body: method === 'GET' ? undefined : JSON.stringify({ phoneNumber: phone, ...body }),
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) {
    const detail = (d as { detail?: unknown }).detail
    throw new Error(typeof detail === 'string' ? detail : detail ? JSON.stringify(detail) : `Request failed (${r.status})`)
  }
  return d as T
}

export const api = {
  health: () => fetch(`${BASE}/health`).then((r) => r.json() as Promise<{ ok: boolean; hasKey: boolean; useDatabase: boolean; historyDays: number }>),

  analyze: (phone: string, b: { text?: string | null; imageBase64?: string | null; imageMimeType?: string | null; mealType?: MealType | null }) =>
    call<Analysis>('/api/auth/food/analyze', phone, b),

  fix: (phone: string, b: { analysisId: string; action: string; itemId?: string | null; foodCode?: string; correctedName?: string; grams?: number | null; quantity?: number; unit?: string }) =>
    call<Analysis>('/api/auth/food/fix', phone, b),

  confirm: (phone: string, analysisId: string, mealType: MealType | null) =>
    call<{ meal: Meal }>('/api/auth/food/confirm', phone, { analysisId, mealType }),

  search: (phone: string, query: string, limit = 6) =>
    call<{ results: SearchResult[] }>('/api/auth/food/search', phone, { query, limit }),

  history: (phone: string, date: string, days: number) =>
    call<{ days: DiaryDay[] }>('/api/auth/food/history', phone, { date, days }),

  deleteMeal: (phone: string, mealId: string) => call<object>('/api/auth/food/meals/delete', phone, { mealId }),

  reviewQueue: (status: string) =>
    call<{ items: ReviewItem[] }>(`/api/admin/food/review-queue?status=${status}`, 'admin', null, { method: 'GET', admin: true }),

  decide: async (id: string, decision: 'approve' | 'reject') => {
    await fetch(`${BASE}/api/admin/food/review/${encodeURIComponent(id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token('admin', true)}` },
      body: JSON.stringify({ decision }),
    })
  },
}
