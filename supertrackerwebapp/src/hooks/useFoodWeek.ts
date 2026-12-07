import { useEffect, useState } from 'react'
import { getFoodWeek, type FoodWeek } from '@web/supertracker/api/food/weekApi'

// The week holding the chosen day. Loads again when the day or that day's
// calories change, so the rings follow new food. Fails quietly.

export function useFoodWeek(date: string, dayKcal: number): FoodWeek | null {
  const [week, setWeek] = useState<FoodWeek | null>(null)

  useEffect(() => {
    let live = true
    getFoodWeek(date)
      .then((w) => {
        if (live) setWeek(w)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [date, dayKcal])

  return week
}