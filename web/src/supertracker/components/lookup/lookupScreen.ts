import type { Recipe } from '../../api/recipes/recipesApi'
import type { LookupOption } from './LookupOptions'

// What Look up opens from the Add food panel: a food, a recipe or one of
// the options.

export type LookupScreen =
  | { kind: 'home' }
  | { kind: 'food'; id: number; from: 'home' | 'favorites' }
  | { kind: 'recipe'; recipe: Recipe }
  | { kind: LookupOption }

export const OPTION_ORDER: LookupOption[] = ['recipes', 'past', 'favorites', 'mine', 'combos', 'compare']