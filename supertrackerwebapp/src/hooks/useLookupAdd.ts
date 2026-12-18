import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { getFood, type FoodHit, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'

// Quick Add on Look up and the message after each add. Same steps as the
// app's Look up page.

type Options = {
  date: string
  dayName: string
  meal: Meal
  target: FoodTarget
  onAdded: () => void
}

export function useLookupAdd({ date, dayName, meal, target, onAdded }: Options) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function added(message: string) {
    setNotice(message)
    setError(null)
    onAdded()
  }

  function clear() {
    setNotice(null)
    setError(null)
  }

  async function quickAdd(hit: FoodHit) {
    setBusyId(hit.id)
    clear()
    try {
      const food = await getFood(hit.id)
      const portion = food.portions.find((p) => p.isDefault) ?? food.portions[0]
      if (!portion) throw new Error(h.noPortion)
      await target.addFood(date, { foodId: food.id, portionId: portion.id, quantity: 1, meal })
      added(`${t.added}: ${food.name}, 1 ${portion.description} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusyId(null)
    }
  }

  return { busyId, notice, error, added, clear, quickAdd }
}