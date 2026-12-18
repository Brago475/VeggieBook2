import { useCallback, useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { getFood, type FoodHit, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_RECIPES } from '@web/supertracker/strings/recipes/recipes'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { portionAmount } from '../utils/portionText'

// Quick Add on Look up and the message after each add. Same steps as the
// app's Look up page. addRecipe adds one serving of a VeggieBook recipe.
// dismiss hides the message only; clear hides the message and the error.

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
  const r = useStrings(ST_RECIPES)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function added(message: string) {
    setNotice(message)
    setError(null)
    onAdded()
  }

  const dismiss = useCallback(() => setNotice(null), [])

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
      added(`${t.added}: ${food.name}, ${portionAmount(1, portion.description)} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusyId(null)
    }
  }

  async function addRecipe(recipe: Recipe): Promise<boolean> {
    clear()
    try {
      await target.addRecipe(date, { recipeId: recipe.id, servings: 1, meal })
      added(`${r.added}: ${recipe.title}, 1 ${r.serving} (${t.meals[meal]}, ${dayName})`)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      return false
    }
  }

  return { busyId, notice, error, added, dismiss, clear, quickAdd, addRecipe }
}