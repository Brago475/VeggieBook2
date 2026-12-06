import { apiFetch } from '../../../utils/api'
import type { DayEntry, DayTotals, Meal } from '../food/foodLogApi'

// SuperTracker2 Food Planner endpoints (api/SuperTracker/PlanController.cs).
// Plans cover today to 14 days ahead. Planned food never counts in the log
// until a meal is logged. "quick" is the group for vegetables with no meal.

export const PLAN_DAYS = 14
export const QUICK_KEY = 'quick'

export type PlanMealKey = Meal | typeof QUICK_KEY

export type PlanEntry = DayEntry & { logged: boolean }

export type PlanMeal = {
  meal: PlanMealKey
  count: number
  kcal: number
  logged: boolean
}

export type PlanDay = {
  date: string
  hidden: boolean
  entries: PlanEntry[]
  totals: DayTotals
  meals: PlanMeal[]
}

function lang(): string {
  return typeof document !== 'undefined' && document.documentElement.lang === 'es' ? 'es' : 'en'
}

export function getPlan(date: string): Promise<PlanDay> {
  return apiFetch<PlanDay>(`/supertracker/plans/${date}?lang=${lang()}`)
}

export function planAddFood(
  date: string,
  input: { foodId: number; portionId: number; quantity: number; meal: Meal },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/plans/${date}/foods`, { method: 'POST', body: input })
}

export function planAddVegetable(
  date: string,
  key: string,
  cups: number,
  meal: Meal | null = null,
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/plans/${date}/vegetables`, {
    method: 'POST',
    body: { key, cups, meal },
  })
}

export function planAddRecipe(
  date: string,
  input: { recipeId: number; servings: number; meal: Meal },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/plans/${date}/recipes`, { method: 'POST', body: input })
}

export function planAddCustom(date: string, customFoodId: number, quantity: number, meal: Meal) {
  return apiFetch<{ id: number }>(`/supertracker/plans/${date}/custom`, {
    method: 'POST',
    body: { customFoodId, quantity, meal },
  })
}

export function planAddCombo(id: number, date: string, meal: Meal): Promise<{ added: number }> {
  return apiFetch<{ added: number }>(`/supertracker/plans/${date}/combos`, {
    method: 'POST',
    body: { comboId: id, meal },
  })
}

export function copyPlan(date: string, toDate: string): Promise<{ copied: number }> {
  return apiFetch<{ copied: number }>(`/supertracker/plans/${date}/copy`, {
    method: 'POST',
    body: { toDate },
  })
}

// meal null logs every meal not yet logged.
export function logPlan(date: string, meal: PlanMealKey | null): Promise<{ logged: number }> {
  return apiFetch<{ logged: number }>(`/supertracker/plans/${date}/log`, { method: 'POST', body: { meal } })
}

export function hidePlan(date: string): Promise<void> {
  return apiFetch<void>(`/supertracker/plans/${date}/hide`, { method: 'POST' })
}

export function editPlanEntry(
  id: number,
  input: { quantity: number; portionId: number | null; meal: Meal | null },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/plan-entries/${id}`, { method: 'PUT', body: input })
}

export function deletePlanEntry(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/plan-entries/${id}`, { method: 'DELETE' })
}