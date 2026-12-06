import { apiFetch } from '../../../utils/api'

// SuperTracker2 My Weight Manager (api/SuperTracker/WeightManagerController.cs).
// Weekly weigh-ins next to average calories and activity minutes, oldest
// week first. Goal weights come from the NIH Body Weight Planner.

export const BODY_WEIGHT_PLANNER_URL = 'https://www.niddk.nih.gov/bwp'

export type WeightWeek = {
  weekStart: string
  weightKg: number | null
  avgKcal: number | null
  loggedDays: number
  countedMinutes: number
}

export type WeightManager = {
  weeks: WeightWeek[]
  calorieGoal: number
  activityGoal: number
}

export function getWeightManager(today: string, weeks: number): Promise<WeightManager> {
  return apiFetch<WeightManager>(`/supertracker/weight-manager?today=${today}&weeks=${weeks}`)
}