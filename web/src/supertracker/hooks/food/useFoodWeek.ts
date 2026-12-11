import { useEffect, useState } from 'react'
import { getFoodWeek, type FoodWeek } from '../../api/food/weekApi'

// The week holding the chosen day. Loads again when the day or that day's
// calories change, so the rings follow new food. Weeks already loaded show
// at once while the fresh copy loads. Fails quietly. Shared by the app and
// the website.

const cache = new Map<string, FoodWeek>()

export function useFoodWeek(date: string, dayKcal: number): FoodWeek | null {
  const [week, setWeek] = useState<FoodWeek | null>(() => cache.get(date) ?? null)

  useEffect(() => {
    let live = true
    const hit = cache.get(date)
    if (hit) setWeek(hit)
    getFoodWeek(date)
      .then((w) => {
        cache.set(date, w)
        if (live) setWeek(w)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [date, dayKcal])

  return week
}