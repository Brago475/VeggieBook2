import { apiFetch } from '../../../utils/api'

// SuperTracker2 activity endpoints (api/SuperTracker/ActivityController.cs).
// Dates are the calendar day on this device, as yyyy-MM-dd. Activity names
// are English only (the original SuperTracker list).

export type Intensity = 'light' | 'moderate' | 'vigorous'

export const ACTIVITY_CATEGORIES = ['walking', 'conditioning', 'sports', 'home', 'occupation', 'other'] as const

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number]

export type Activity = {
  id: number
  name: string
  category: ActivityCategory
  intensity: Intensity
  mets: number
  muscle: boolean
}

export type ActivityEntry = {
  id: number
  activityId: number
  name: string
  category: ActivityCategory
  intensity: Intensity
  muscle: boolean
  minutes: number
}

// Monday to Sunday. countedMinutes is moderate plus twice vigorous.
export type ActivityWeek = {
  start: string
  end: string
  moderateMinutes: number
  vigorousMinutes: number
  lightMinutes: number
  countedMinutes: number
  goal: number
  muscleDays: number
  muscleGoal: number
}

export type ActivityDay = {
  date: string
  entries: ActivityEntry[]
  week: ActivityWeek
}

export const MIN_MINUTES = 1
export const MAX_MINUTES = 1440

// Minutes toward the weekly goal: vigorous counts twice, light not at all.
export function countedMinutes(intensity: Intensity, minutes: number): number {
  if (intensity === 'vigorous') return minutes * 2
  return intensity === 'moderate' ? minutes : 0
}

// Whole minutes from 1 to 1440, or null.
export function parseMinutes(text: string): number | null {
  const value = text.trim()
  if (!/^\d+$/.test(value)) return null
  const n = Number(value)
  return n >= MIN_MINUTES && n <= MAX_MINUTES ? n : null
}

export function searchActivities(q: string, category: ActivityCategory | null): Promise<Activity[]> {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  return apiFetch<Activity[]>(`/supertracker/activities?${params.toString()}`)
}

export function getRecentActivities(): Promise<Activity[]> {
  return apiFetch<Activity[]>('/supertracker/activities/recent')
}

export function getActivityDay(date: string): Promise<ActivityDay> {
  return apiFetch<ActivityDay>(`/supertracker/days/${date}/activities`)
}

export function addActivity(date: string, activityId: number, minutes: number): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/days/${date}/activities`, {
    method: 'POST',
    body: { activityId, minutes },
  })
}

export function editActivity(id: number, minutes: number): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/activity-entries/${id}`, {
    method: 'PUT',
    body: { minutes },
  })
}

export function deleteActivity(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/activity-entries/${id}`, { method: 'DELETE' })
}