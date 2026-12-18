import { useEffect, useState } from 'react'
import { getDay, type DayEntry, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { addDays } from '@web/supertracker/utils/dates'

// The chosen meal from the last 7 days before the day being viewed, the
// same as the app's Past meals. Days with nothing in that meal are left out.

export type PastRow = { date: string; entries: DayEntry[] }

const DAYS = 7

export function usePastMeals(date: string, meal: Meal) {
  const [rows, setRows] = useState<PastRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setRows(null)
    setError(null)
    const dates = Array.from({ length: DAYS }, (_, i) => addDays(date, -(i + 1)))
    Promise.all(dates.map((d) => getDay(d)))
      .then((days) => {
        if (!live) return
        setRows(
          days
            .map((d, i) => ({ date: dates[i], entries: d.entries.filter((e) => e.meal === meal) }))
            .filter((r) => r.entries.length > 0),
        )
      })
      .catch((err) => {
        if (live) setError(err instanceof Error ? err.message : '')
      })
    return () => {
      live = false
    }
  }, [date, meal])

  return { rows, error }
}