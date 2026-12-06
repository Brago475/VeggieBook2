import { apiFetch } from '../../../utils/api'
import type { Amounts, Meal } from '../food/foodLogApi'

// SuperTracker2 recipe endpoints (api/SuperTracker/RecipesController.cs and
// FoodLogController.cs). Estimates come from each recipe's ingredients.
// status: "ready", "review" (estimate with an assumption) or "none" (no
// estimate; perServing is null and the recipe can't be added).

export type RecipeStatus = 'ready' | 'review' | 'none'

export type Recipe = {
  id: number
  title: string
  vegetable: string
  servingsText: string
  servings: number | null
  status: RecipeStatus
  note: string | null
  photos: string[]
  perServing: Amounts | null
}

export type RecipeVegetable = {
  code: string
  name: string
}

export type RecipeList = {
  vegetables: RecipeVegetable[]
  recipes: Recipe[]
}

function lang(): string {
  return typeof document !== 'undefined' && document.documentElement.lang === 'es' ? 'es' : 'en'
}

export function getRecipes(): Promise<RecipeList> {
  return apiFetch<RecipeList>(`/supertracker/recipes?lang=${lang()}`)
}

export function addRecipe(
  date: string,
  input: { recipeId: number; servings: number; meal: Meal },
): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/days/${date}/recipes`, { method: 'POST', body: input })
}