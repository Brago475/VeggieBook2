import type { Activity, ActivityEntry, ActivitySet } from '../api/activity/activityApi'
import type { ST_ACTIVITY } from '../strings/activity/activity'
import { count, tenth } from './format'

// Text for activities: the variant label, pace, total weight lifted, the
// details of a log ("3.1 mi, 9:41 per mile, Moderate") and the line under
// a log's type name. Also groups a list of activities by type.

type Words = (typeof ST_ACTIVITY)['en']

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