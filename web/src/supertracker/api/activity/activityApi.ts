import { apiFetch } from '../../../utils/api'

// SuperTracker2 activity endpoints (api/SuperTracker/ActivityController.cs).
// Dates are the calendar day on this device, as yyyy-MM-dd. Activity names
// are English only (the original SuperTracker list). icon, kind, group and
// variant come from api/SuperTracker/ActivityKinds.cs: group is the broad
// type ("Walking"), variant the rest of the name ("3 mph, moderate pace"),
// empty for general.
//
// Status: done (counts toward the week), active (in progress, with
// startedAt) or planned (not started). For an active entry, minutes is the
// goal until it is finished. Weeks run Sunday to Saturday.
//
// My activities: the starters come first with fixed true; they cannot be
// removed or moved.

export type Intensity = 'light' | 'moderate' | 'vigorous'

export const ACTIVITY_CATEGORIES = ['walking', 'conditioning', 'sports', 'home', 'occupation', 'other'] as const

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number]

// distance: time and distance; strength: exercises with sets, reps and
// weight; other: time only.
export type ActivityKind = 'distance' | 'strength' | 'other'

export type DistanceUnit = 'mi' | 'laps'

export const ENTRY_STATUSES = ['done', 'active', 'planned'] as const

export type EntryStatus = (typeof ENTRY_STATUSES)[number]

export const PARTS_OF_DAY = ['morning', 'afternoon', 'evening'] as const

export type PartOfDay = (typeof PARTS_OF_DAY)[number]

export const ACTIVITY_ICONS = [
  'walking',
  'running',
  'cycling',
  'lifting',
  'swimming',
  'yoga',
  'dancing',
  'hiking',
  'basketball',
  'soccer',
  'tennis',
  'jumprope',
  'rowing',
  'gardening',
  'stretching',
  'other',
] as const

export type ActivityIconName = (typeof ACTIVITY_ICONS)[number]

export type Activity = {
  id: number
  name: string
  group: string
  variant: string
  category: ActivityCategory
  intensity: Intensity
  mets: number
  muscle: boolean
  icon: ActivityIconName
  kind: ActivityKind
  distanceUnit: DistanceUnit | null
  // Only in My activities: true for a starter.
  fixed?: boolean
}

// One type in Add an activity: how many kinds it has and the kind logged
// by default.
export type ActivityTypeInfo = {
  group: string
  icon: ActivityIconName
  kind: ActivityKind
  count: number
  pick: Activity
}

export type ActivitySet = {
  exercise: string
  sets: number
  reps: number
  weightLb: number
}

export type ActivityEntry = {
  id: number
  activityId: number
  name: string
  group: string
  variant: string
  category: ActivityCategory
  intensity: Intensity
  muscle: boolean
  icon: ActivityIconName
  kind: ActivityKind
  minutes: number
  distance: number | null
  distanceUnit: DistanceUnit | null
  note: string
  status: EntryStatus
  startedAt: string | null
  partOfDay: PartOfDay | null
  sets: ActivitySet[]
}

export type ActivityWeekDay = {
  date: string
  minutes: number
  countedMinutes: number
}

// Sunday to Saturday, done entries only. countedMinutes is moderate plus
// twice vigorous.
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
  days: ActivityWeekDay[]
}

export type ActivityDay = {
  date: string
  entries: ActivityEntry[]
  week: ActivityWeek
}

// Details beyond minutes. On edit, a detail left out keeps its value;
// distance 0 clears it; partOfDay '' clears it; sets replace the old ones.
export type ActivityExtra = {
  distance?: number
  note?: string
  sets?: ActivitySet[]
  status?: EntryStatus
  partOfDay?: PartOfDay | ''
}

export const MIN_MINUTES = 1
export const MAX_MINUTES = 1440
export const MAX_NOTE = 500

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

// The main types, or every type matching q.
export function getActivityTypes(q: string): Promise<ActivityTypeInfo[]> {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  return apiFetch<ActivityTypeInfo[]>(`/supertracker/activities/types?${params.toString()}`)
}

export function getRecentActivities(): Promise<Activity[]> {
  return apiFetch<Activity[]>('/supertracker/activities/recent')
}

export function getVariants(activityId: number): Promise<Activity[]> {
  return apiFetch<Activity[]>(`/supertracker/activities/${activityId}/variants`)
}

export function getMyActivities(): Promise<Activity[]> {
  return apiFetch<Activity[]>('/supertracker/my-activities')
}

export function addMyActivity(activityId: number): Promise<{ activityId: number }> {
  return apiFetch<{ activityId: number }>('/supertracker/my-activities', {
    method: 'POST',
    body: { activityId },
  })
}

// The order of the account's own activities; starters stay first.
export function orderMyActivities(activityIds: number[]): Promise<void> {
  return apiFetch<void>('/supertracker/my-activities/order', {
    method: 'PUT',
    body: { activityIds },
  })
}

export function removeMyActivity(activityId: number): Promise<void> {
  return apiFetch<void>(`/supertracker/my-activities/${activityId}`, { method: 'DELETE' })
}

export function getActivityDay(date: string): Promise<ActivityDay> {
  return apiFetch<ActivityDay>(`/supertracker/days/${date}/activities`)
}

export function addActivity(
  date: string,
  activityId: number,
  minutes: number,
  extra: ActivityExtra = {},
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/days/${date}/activities`, {
    method: 'POST',
    body: { activityId, minutes, ...extra },
  })
}

export function editActivity(id: number, minutes: number, extra: ActivityExtra = {}): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/activity-entries/${id}`, {
    method: 'PUT',
    body: { minutes, ...extra },
  })
}

// Not started to in progress.
export function startActivity(id: number): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/activity-entries/${id}/start`, { method: 'POST' })
}

// In progress to done. Without minutes, the server uses the time since start.
export function finishActivity(
  id: number,
  minutes?: number,
  partOfDay?: PartOfDay,
): Promise<{ id: number; minutes: number }> {
  return apiFetch<{ id: number; minutes: number }>(`/supertracker/activity-entries/${id}/finish`, {
    method: 'POST',
    body: { minutes, partOfDay },
  })
}

export function deleteActivity(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/activity-entries/${id}`, { method: 'DELETE' })
}