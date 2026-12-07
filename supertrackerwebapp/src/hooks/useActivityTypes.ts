import { useEffect, useState } from 'react'
import { getActivityTypes, type ActivityTypeWeek } from '@web/supertracker/api/activity/activityTypesApi'

// The week's activity by type. Loads again when the date or the day's
// activity changes.

export function useActivityTypes(date: string, version: unknown): ActivityTypeWeek[] | null {
  const [types, setTypes] = useState<ActivityTypeWeek[] | null>(null)

  useEffect(() => {
    let live = true
    getActivityTypes(date)
      .then((res) => {
        if (live) setTypes(res.types)
      })
      .catch(() => {
        if (live) setTypes([])
      })
    return () => {
      live = false
    }
  }, [date, version])

  return types
}