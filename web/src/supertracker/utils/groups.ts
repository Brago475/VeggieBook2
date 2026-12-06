import type { Amounts } from '../api/food/foodLogApi'
import type { Plan } from '../api/common/superTrackerApi'

// Food groups counted in servings. Protein is counted in grams.

export const GROUP_KEYS = ['vegetables', 'fruits', 'dairy', 'wholeGrains', 'healthyFats'] as const

export type GroupKey = (typeof GROUP_KEYS)[number]

export const GROUP_COUNT = GROUP_KEYS.length + 1

export function groupsMet(plan: Plan, totals: Amounts): number {
  const served = GROUP_KEYS.filter((k) => totals[k] >= plan.servings[k].min).length
  return served + (totals.proteinG >= plan.proteinGrams.min ? 1 : 0)
}