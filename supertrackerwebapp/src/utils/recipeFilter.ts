import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'

// Recipes for the Recipes pop-up. Only recipes with an estimate can be
// added. veg: at least half a cup of vegetables a serving, most first.
// light: under 150 calories a serving, lightest first. all: by title.

export type RecipeFilter = 'veg' | 'light' | 'all'

const VEG_MIN = 0.5
const LIGHT_MAX = 150

export function filterRecipes(recipes: Recipe[], filter: RecipeFilter, query: string): Recipe[] {
  const q = query.trim().toLowerCase()
  const base = recipes.filter((r) => r.perServing !== null && (q === '' || r.title.toLowerCase().includes(q)))
  const veg = (r: Recipe) => r.perServing?.vegetables ?? 0
  const kcal = (r: Recipe) => r.perServing?.kcal ?? 0

  if (filter === 'veg') return base.filter((r) => veg(r) >= VEG_MIN).sort((a, b) => veg(b) - veg(a))
  if (filter === 'light') return base.filter((r) => kcal(r) < LIGHT_MAX).sort((a, b) => kcal(a) - kcal(b))
  return [...base].sort((a, b) => a.title.localeCompare(b.title))
}