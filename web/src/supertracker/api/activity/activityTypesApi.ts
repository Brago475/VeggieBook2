import { apiFetch } from '../../../utils/api'
import type { ActivityEntry } from './activityApi'

// The week's activity by type (api/SuperTracker/ActivityWeekController.cs).

export type ActivityTypeWeek = {
  group: string
  icon: ActivityEntry['icon']
  times: number
  minutes: number
  active: boolean
  planned: boolean
}

export type ActivityTypesWeek = {
  weekStart: string
  weekEnd: string
  types: ActivityTypeWeek[]
}

export function getActivityTypes(date: string): Promise<ActivityTypesWeek> {
  return apiFetch<ActivityTypesWeek>(`/supertracker/days/${date}/activity-types`)
}