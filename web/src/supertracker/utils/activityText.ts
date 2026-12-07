import type { ActivityEntry, ActivitySet } from '../api/activity/activityApi'
import type { ST_ACTIVITY } from '../strings/activity/activity'
import { count, tenth } from './format'

// Text for logged activities: pace, total weight lifted, and the one line
// of details under a log ("3.1 mi, 9:41 per mile, Moderate").

type Words = (typeof ST_ACTIVITY)['en']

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