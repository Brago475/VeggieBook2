import { addCombo } from './combosApi'
import { addCustomFood } from './customFoodsApi'
import { addFood, addVegetable, deleteEntry, editEntry, type Meal } from './foodLogApi'
import {
  deletePlanEntry,
  editPlanEntry,
  planAddCombo,
  planAddCustom,
  planAddFood,
  planAddRecipe,
  planAddVegetable,
} from '../plan/planApi'
import { addRecipe } from '../recipes/recipesApi'

// Where added and edited food goes: the food log, or the plan for a future
// day. Screens take a target so the same screen works for both.

export type FoodTarget = {
  kind: 'log' | 'plan'
  addFood: (
    date: string,
    input: { foodId: number; portionId: number; quantity: number; meal: Meal },
  ) => Promise<unknown>
  addVegetable: (date: string, key: string, cups: number, meal?: Meal | null) => Promise<unknown>
  addRecipe: (date: string, input: { recipeId: number; servings: number; meal: Meal }) => Promise<unknown>
  addCustom: (date: string, customFoodId: number, quantity: number, meal: Meal) => Promise<unknown>
  addCombo: (id: number, date: string, meal: Meal) => Promise<unknown>
  editEntry: (
    id: number,
    input: { quantity: number; portionId: number | null; meal: Meal | null },
  ) => Promise<unknown>
  deleteEntry: (id: number) => Promise<void>
}

export const LOG_TARGET: FoodTarget = {
  kind: 'log',
  addFood,
  addVegetable,
  addRecipe,
  addCustom: addCustomFood,
  addCombo,
  editEntry,
  deleteEntry,
}

export const PLAN_TARGET: FoodTarget = {
  kind: 'plan',
  addFood: planAddFood,
  addVegetable: planAddVegetable,
  addRecipe: planAddRecipe,
  addCustom: planAddCustom,
  addCombo: planAddCombo,
  editEntry: editPlanEntry,
  deleteEntry: deletePlanEntry,
}