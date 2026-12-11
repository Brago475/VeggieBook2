import type { ST_DAY_TITLE } from '../strings/activity/dayTitle'
import { addDays, todayKey, weekdayDate } from './dates'

// The heading over a day's activities: yesterday, today or tomorrow by
// name, any other day as "Activity on Mon, Dec 14".

type Words = (typeof ST_DAY_TITLE)['en']

export function activityDayTitle(key: string, locale: string, w: Words): string {
  const today = todayKey()
  if (key === today) return w.today
  if (key === addDays(today, -1)) return w.yesterday
  if (key === addDays(today, 1)) return w.tomorrow
  return `${w.on} ${weekdayDate(key, locale)}`
}