import { apiFetch } from '../../../utils/api'
import type { DayTotals } from '../food/foodLogApi'

// SuperTracker2 My Reports (api/SuperTracker/ReportsController.cs). Up to
// 90 days. Averages count only days with food logged.

export type ReportDay = { date: string; kcal: number | null }

export type ReportTargets = {
  calories: number
  vegetables: number
  fruits: number
  dairy: number
  wholeGrains: number
  healthyFats: number
  proteinG: number
  fiberG: number
  sodiumMg: number
  saturatedFatG: number
}

export type ReportMeal = { meal: string; kcal: number; share: number }

export type ReportWeek = { weekStart: string; countedMinutes: number; goal: number; muscleDays: number }

export type ReportWeight = { date: string; weightKg: number }

export type Report = {
  from: string
  to: string
  totalDays: number
  loggedDays: number
  days: ReportDay[]
  average: DayTotals | null
  targets: ReportTargets
  meals: ReportMeal[]
  weeks: ReportWeek[]
  muscleDays: number
  weights: ReportWeight[]
}

export function getReport(from: string, to: string): Promise<Report> {
  return apiFetch<Report>(`/supertracker/reports?from=${from}&to=${to}`)
}