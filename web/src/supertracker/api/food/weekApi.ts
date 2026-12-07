import { apiFetch } from '../../../utils/api'
import type { Amounts } from './foodLogApi'

// The food log's week (Sunday to Saturday) holding a day
// (api/SuperTracker/FoodWeekController.cs).

export type WeekDay = {
  date: string
  totals: Amounts
}

export type FoodWeek = {
  weekStart: string
  days: WeekDay[]
}

export function getFoodWeek(date: string): Promise<FoodWeek> {
  return apiFetch<FoodWeek>(`/supertracker/days/${date}/week`)
}