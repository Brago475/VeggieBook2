import { getFood, type DayEntry, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'

// Adds one food from a past meal again, the same way it was logged: a
// recipe by servings, an own food by quantity, a quick-add vegetable by
// cups, and a USDA food by its portion (or the same grams in the default
// portion when that portion is gone).

export function canAddEntry(e: DayEntry): boolean {
  return e.recipeId !== null || e.customFoodId !== null || e.foodId !== null || e.vegetableKey !== null
}

export async function addEntry(target: FoodTarget, date: string, e: DayEntry, meal: Meal, noPortion: string) {
  if (e.recipeId !== null) {
    await target.addRecipe(date, { recipeId: e.recipeId, servings: e.quantity, meal })
    return
  }
  if (e.customFoodId !== null) {
    await target.addCustom(date, e.customFoodId, e.quantity, meal)
    return
  }
  if (e.foodId !== null) {
    const food = await getFood(e.foodId)
    const same = food.portions.find((p) => p.description === e.portion)
    const portion = same ?? food.portions.find((p) => p.isDefault) ?? food.portions[0]
    if (!portion) throw new Error(noPortion)
    const quantity = same ? e.quantity : Math.max(0.1, Math.round((e.grams / portion.grams) * 10) / 10)
    await target.addFood(date, { foodId: food.id, portionId: portion.id, quantity, meal })
    return
  }
  if (e.vegetableKey !== null) {
    await target.addVegetable(date, e.vegetableKey, e.amounts.vegetables || e.quantity, meal)
  }
}