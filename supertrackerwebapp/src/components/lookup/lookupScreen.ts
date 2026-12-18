import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import type { LookupOption } from '@web/supertracker/components/lookup/LookupOptions'

// What the left column of the desktop Look up shows.

export type LookupScreen =
  | { kind: 'home' }
  | { kind: 'food'; id: number; from: 'home' | 'favorites' }
  | { kind: 'recipe'; recipe: Recipe }
  | { kind: LookupOption }

export const OPTION_ORDER: LookupOption[] = ['recipes', 'past', 'favorites', 'mine', 'combos', 'compare']