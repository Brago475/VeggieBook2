import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'

// VeggieBook recipes for the Look up card. Only recipes with an estimate.
// While the day is short on vegetables, recipes that fit the calories left
// and add the most vegetables come first.

export const MAX_PICKS = 12

export function recipePicks(recipes: Recipe[], plan: Plan, totals: Amounts): Recipe[] {
  const ready = recipes.filter((x) => x.perServing !== null)
  const vegLeft = plan.servings.vegetables.min - totals.vegetables
  if (vegLeft <= 0) return ready.slice(0, MAX_PICKS)
  const calLeft = plan.calories - totals.kcal
  const fits = (x: Recipe) => calLeft <= 0 || (x.perServing?.kcal ?? 0) <= calLeft
  const veg = (x: Recipe) => x.perServing?.vegetables ?? 0
  return [...ready].sort((a, b) => Number(fits(b)) - Number(fits(a)) || veg(b) - veg(a)).slice(0, MAX_PICKS)
}