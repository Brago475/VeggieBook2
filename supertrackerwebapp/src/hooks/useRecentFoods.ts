import { useEffect, useState } from 'react'
import { getRecentFoods, type FoodHit } from '@web/supertracker/api/food/foodLogApi'

// The account's recently added foods. Fails quietly: the list stays empty.

export function useRecentFoods(): FoodHit[] {
  const [list, setList] = useState<FoodHit[]>([])

  useEffect(() => {
    let live = true
    getRecentFoods()
      .then((foods) => {
        if (live) setList(foods)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  return list
}