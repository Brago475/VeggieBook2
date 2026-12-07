import type { Activity, ActivityEntry, ActivitySet, EntryStatus, PartOfDay } from '../api/activity/activityApi'
import type { ST_ACTIVITY } from '../strings/activity/activity'
import { count, tenth } from './format'

// Text for activities: the variant label, pace, total weight lifted, the
// details of a log ("3.1 mi, 9:41 per mile, Moderate"), the line under a
// log's type name, and the timer. Also groups a list of activities by type
// and orders the day's logs by status.

type Words = (typeof ST_ACTIVITY)['en']

const MAX_MINUTES = 1440

// "General" for an empty or general variant; otherwise the variant with a
// capital first letter.
export function variantLabel(variant: string, a: Words): string {
  const v = variant.trim()
  if (v === '' || /^general$/i.test(v)) return a.general
  return v.charAt(0).toUpperCase() + v.slice(1)
}

// Minutes per mile as m:ss, or null without time or distance.
export function pace(minutes: number, miles: number): string | null {
  if (minutes <= 0 || miles <= 0) return null
  const perMile = minutes / miles
  let whole = Math.floor(perMile)
  let seconds = Math.round((perMile - whole) * 60)
  if (seconds === 60) {
    whole += 1
    seconds = 0
  }
  return `${whole}:${String(seconds).padStart(2, '0')}`
}

// Sets times reps times weight, added up.
export function volumeLb(sets: ActivitySet[]): number {
  return sets.reduce((sum, s) => sum + s.sets * s.reps * s.weightLb, 0)
}

export function entryDetail(e: ActivityEntry, a: Words): string {
  const level = a[e.intensity]

  if (e.kind === 'strength' && e.sets.length > 0) {
    const sets = e.sets.reduce((n, s) => n + s.sets, 0)
    return `${e.sets.length} ${a.exercisesWord}, ${sets} ${a.setsWord}, ${count(volumeLb(e.sets))} ${a.lbLifted}`
  }

  if (e.distance !== null) {
    const unit = e.distanceUnit === 'laps' ? a.laps : a.mi
    const p = e.distanceUnit === 'mi' ? pace(e.minutes, e.distance) : null
    return [`${tenth(e.distance)} ${unit}`, p ? `${p} ${a.perMile}` : null, level].filter(Boolean).join(', ')
  }

  return level
}

// The line under a log's type name: the exact kind (left out when general)
// and the details.
export function entrySub(e: ActivityEntry, a: Words): string {
  const kind = variantLabel(e.variant, a)
  const detail = entryDetail(e, a)
  return kind === a.general ? detail : `${kind}, ${detail}`
}

// Clock time of an ISO moment on this device, like "6:58 PM".
export function clockTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
}

// The gray line under a row in Today:
//   in progress  "General, started 6:58 PM"
//   not started  "Evening, about 45 min"
//   done         "Morning, 3.5 mph, brisk, 1.5 mi, Moderate"
export function entryLine(e: ActivityEntry, a: Words, locale: string): string {
  const part = e.partOfDay ? a.partsOfDay[e.partOfDay] : null
  if (e.status === 'active') {
    const kind = variantLabel(e.variant, a)
    return e.startedAt ? `${kind}, ${a.startedWord} ${clockTime(e.startedAt, locale)}` : kind
  }
  if (e.status === 'planned') return [part, `${a.about} ${count(e.minutes)} ${a.min}`].filter(Boolean).join(', ')
  return [part, entrySub(e, a)].filter(Boolean).join(', ')
}

const STATUS_ORDER: Record<EntryStatus, number> = { active: 0, planned: 1, done: 2 }

// In progress first, then not started, then done; each in logged order.
export function byStatus(entries: ActivityEntry[]): ActivityEntry[] {
  return entries
    .map((e, i) => ({ e, i }))
    .sort((x, y) => STATUS_ORDER[x.e.status] - STATUS_ORDER[y.e.status] || x.i - y.i)
    .map((x) => x.e)
}

// Whole seconds since an ISO moment, never below 0.
export function elapsedSeconds(startedAt: string, now: number): number {
  return Math.max(0, Math.floor((now - Date.parse(startedAt)) / 1000))
}

// m:ss, or h:mm:ss from one hour.
export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

// Timed minutes for Finish: rounded, from 1 to 1440.
export function timedMinutes(startedAt: string, now: number): number {
  return Math.min(MAX_MINUTES, Math.max(1, Math.round(elapsedSeconds(startedAt, now) / 60)))
}

// Part of the day on this device: before noon, before 5 PM, or later.
export function partOfDayAt(when: Date = new Date()): PartOfDay {
  const h = when.getHours()
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
}

export type ActivityType = {
  group: string
  members: Activity[]
  pick: Activity
}

// One entry per type, in list order. pick is the type's general kind, else
// its first moderate kind, else its first kind.
export function groupByType(list: Activity[]): ActivityType[] {
  const byGroup = new Map<string, Activity[]>()
  for (const act of list) {
    const members = byGroup.get(act.group)
    if (members) members.push(act)
    else byGroup.set(act.group, [act])
  }
  return [...byGroup].map(([group, members]) => ({
    group,
    members,
    pick:
      members.find((m) => m.variant === '' || /^general/i.test(m.variant)) ??
      members.find((m) => m.intensity === 'moderate') ??
      members[0],
  }))
}