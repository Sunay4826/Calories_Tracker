export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export type Nutrients = Record<string, number | null> & {
  energy_kcal?: number | null
  protein_g?: number | null
  carb_g?: number | null
  fat_g?: number | null
  fibre_g?: number | null
  freesugar_g?: number | null
  sodium_mg?: number | null
}

export interface UnitOption { unit: string; gramsPerUnit: number; yours?: boolean }
export interface Alternative { foodCode: string; foodName: string }

export interface Item {
  itemId: string
  name: string
  aiName: string
  quantity: number
  unit: string
  grams: number
  gramsSource?: string
  source: 'database' | 'ai_estimate' | string
  match?: { dataSource: string; method: string; score: number } | null
  needsReview: boolean
  reviewMessages: string[]
  note?: string | null
  edited?: boolean
  nutrients: Nutrients
  aiEstimate?: Nutrients | null
  unitOptions: UnitOption[]
  alternatives: Alternative[]
}

export interface Analysis {
  analysisId: string
  notFood?: boolean
  message?: string
  transcript?: string | null
  needsReview: boolean
  items: Item[]
  totals: Nutrients
  warnings: string[]
  databaseEnabled?: boolean
}

export interface Meal {
  id: string
  mealType: MealType
  loggedAt?: string
  totals: Nutrients
  items: { name: string }[]
}

export interface DiaryDay { date: string; totals: Nutrients; meals: Meal[] }

export interface SearchResult { foodCode: string; foodName: string; kcalPer100g: number; quality?: string }

export interface ReviewItem {
  id: string
  type: 'alias' | 'data'
  status: 'pending' | 'approved' | 'rejected'
  decidedBy?: string
  aiName?: string
  foodName: string
  supporters: string[]
  usersWhoCorrected: number
  agreement: number
  dbKcalPer100g?: number
  aiKcalSamples: number[]
  count?: number
}
