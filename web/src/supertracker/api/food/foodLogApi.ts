import { apiFetch } from '../../../utils/api'

// SuperTracker2 food endpoints (api/SuperTracker/FoodLogController.cs and
// FoodsController.cs). Dates are the calendar day on this device, as
// yyyy-MM-dd. Food names are English only (USDA data).

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack']

// Amounts for one food or a whole day. Vegetables, fruits and dairy are
// cups; whole grains ounce equivalents; healthy fats teaspoons of oil.
// Custom foods count fat, carbs and sugars as zero.
export type Amounts = {
  kcal: number
  vegetables: number
  fruits: number
  dairy: number
  wholeGrains: number
  healthyFats: number
  proteinG: number
  sodiumMg: number
  satFatG: number
  addedSugarG: number
  fiberG: number
  potassiumMg: number
  vitaminCMg: number
  fatG: number
  carbsG: number
  sugarsG: number
}

// A day with nothing logged.
export const NO_AMOUNTS: Amounts = {
  kcal: 0,
  vegetables: 0,
  fruits: 0,
  dairy: 0,
  wholeGrains: 0,
  healthyFats: 0,
  proteinG: 0,
  sodiumMg: 0,
  satFatG: 0,
  addedSugarG: 0,
  fiberG: 0,
  potassiumMg: 0,
  vitaminCMg: 0,
  fatG: 0,
  carbsG: 0,
  sugarsG: 0,
}

export type PerAmount = {
  servings: number
  kcal: number
  fiberG: number
  vitaminCMg: number
  potassiumMg: number
}

export type VegetableChoice = {
  key: string
  vegetable: string
  name: string
  perCup: PerAmount
}

// foodId is set for USDA foods, customFoodId for the account's own foods,
// recipeId for VeggieBook recipes (quantity is servings).
export type DayEntry = {
  id: number
  foodId: number | null
  customFoodId: number | null
  recipeId: number | null
  name: string
  vegetableKey: string | null
  meal: Meal | null
  portion: string
  quantity: number
  grams: number
  amounts: Amounts
}

export type DayTotals = Amounts

export type Day = {
  date: string
  entries: DayEntry[]
  totals: DayTotals
}

export type FoodHit = {
  id: number
  name: string
  category: string | null
  portion: string | null
  portionGrams: number | null
  kcal: number | null
}

export type FoodPortion = {
  id: number
  description: string
  grams: number
  increment: number
  isDefault: boolean
}

export type FoodDetail = {
  id: number
  name: string
  categories: string[]
  isFavorite: boolean
  portions: FoodPortion[]
  per100g: Amounts
}

function lang(): string {
  return typeof document !== 'undefined' && document.documentElement.lang === 'es' ? 'es' : 'en'
}

export function getVegetables(): Promise<VegetableChoice[]> {
  return apiFetch<VegetableChoice[]>(`/supertracker/vegetables?lang=${lang()}`)
}

export function getDay(date: string): Promise<Day> {
  return apiFetch<Day>(`/supertracker/days/${date}?lang=${lang()}`)
}

export function searchFoods(q: string, category: string | null): Promise<FoodHit[]> {
  const params = new URLSearchParams({ q })
  if (category) params.set('category', category)
  return apiFetch<FoodHit[]>(`/supertracker/foods/search?${params.toString()}`)
}

export function getRecentFoods(): Promise<FoodHit[]> {
  return apiFetch<FoodHit[]>('/supertracker/foods/recent')
}

export function getFavoriteFoods(): Promise<FoodHit[]> {
  return apiFetch<FoodHit[]>('/supertracker/foods/favorites')
}

export function getFood(id: number): Promise<FoodDetail> {
  return apiFetch<FoodDetail>(`/supertracker/foods/${id}`)
}

export function setFavorite(id: number, on: boolean): Promise<{ isFavorite: boolean }> {
  return apiFetch<{ isFavorite: boolean }>(`/supertracker/foods/${id}/favorite`, {
    method: 'PUT',
    body: { on },
  })
}

export function addFood(
  date: string,
  input: { foodId: number; portionId: number; quantity: number; meal: Meal },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/days/${date}/foods`, { method: 'POST', body: input })
}

export function addVegetable(
  date: string,
  key: string,
  cups: number,
  meal: Meal | null = null,
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/days/${date}/vegetables`, {
    method: 'POST',
    body: { key, cups, meal },
  })
}

export function copyMeal(date: string, fromDate: string, meal: Meal): Promise<{ copied: number }> {
  return apiFetch<{ copied: number }>(`/supertracker/days/${date}/copy`, {
    method: 'POST',
    body: { fromDate, meal },
  })
}

export function editEntry(
  id: number,
  input: { quantity: number; portionId: number | null; meal: Meal | null },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/entries/${id}`, { method: 'PUT', body: input })
}

export function deleteEntry(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/entries/${id}`, { method: 'DELETE' })
}