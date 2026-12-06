import { apiFetch } from '../../../utils/api'

// SuperTracker2 goal endpoints (api/SuperTracker/GoalsController.cs).
// Dates are the calendar day on this device, as yyyy-MM-dd. Weeks run
// Monday to Sunday. Goal wording is built in utils/goalText.ts.

export type GoalCategory = 'food' | 'limits' | 'habits' | 'activity'

export const GOAL_CATEGORIES: GoalCategory[] = ['food', 'limits', 'habits', 'activity']

export type GoalPresetInfo = {
  key: string
  category: GoalCategory
  auto: boolean
  weekly: boolean
  target: number | null
}

// met is null for days after today and for weekly goals.
export type GoalDay = { date: string; met: boolean | null }

export type GoalWeek = { have: number; goal: number; met: boolean }

export type Goal = {
  id: number
  presetKey: string | null
  customText: string | null
  auto: boolean
  weekly: boolean
  target: number | null
  weekStart: string
  days: GoalDay[]
  daysMet: number
  week: GoalWeek | null
}

export type CompletedGoal = {
  id: number
  presetKey: string | null
  customText: string | null
  completedAt: string
}

export type Goals = {
  weekStart: string
  weekEnd: string
  maxActive: number
  presets: GoalPresetInfo[]
  active: Goal[]
  completed: CompletedGoal[]
}

export type NewGoal = { presetKey: string } | { customText: string }

export const MAX_CUSTOM_LENGTH = 80

export function getGoals(today: string): Promise<Goals> {
  return apiFetch<Goals>(`/supertracker/goals?today=${today}`)
}

// Newest week first.
export function getGoalWeeks(id: number, today: string): Promise<Goal[]> {
  return apiFetch<Goal[]>(`/supertracker/goals/${id}/weeks?today=${today}`)
}

export function addGoal(input: NewGoal): Promise<{ id: number }> {
  return apiFetch<{ id: number }>('/supertracker/goals', { method: 'POST', body: input })
}

export function setGoalDay(id: number, date: string, done: boolean): Promise<void> {
  return apiFetch<void>(`/supertracker/goals/${id}/days/${date}`, { method: 'PUT', body: { done } })
}

export function completeGoal(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/goals/${id}/complete`, { method: 'POST' })
}

export function removeGoal(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/goals/${id}`, { method: 'DELETE' })
}