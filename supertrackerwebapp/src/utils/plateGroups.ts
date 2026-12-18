import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { PLATE_KEYS, type PlateGroup, type PlateKey } from '../components/lookup/plate/plateShape'

// Plate groups from the day's totals and the plan's daily minimums, the same
// numbers as the app's plate. Protein is grams, shown whole.

type Source = {
  amount: (a: Amounts) => number
  goal: (p: Plan) => number
  whole?: boolean
}

export const PLATE_SOURCES: Record<PlateKey, Source> = {
  fruit: { amount: (a) => a.fruits, goal: (p) => p.servings.fruits.min },
  grain: { amount: (a) => a.wholeGrains, goal: (p) => p.servings.wholeGrains.min },
  veg: { amount: (a) => a.vegetables, goal: (p) => p.servings.vegetables.min },
  prot: { amount: (a) => a.proteinG, goal: (p) => p.proteinGrams.min, whole: true },
  dairy: { amount: (a) => a.dairy, goal: (p) => p.servings.dairy.min },
}

export type PlateText = {
  names: Record<PlateKey, string>
  units: Record<PlateKey, string>
}

export function plateGroups(plan: Plan, totals: Amounts, text: PlateText): PlateGroup[] {
  return PLATE_KEYS.map((key) => {
    const source = PLATE_SOURCES[key]
    const eaten = source.amount(totals)
    return {
      key,
      name: text.names[key],
      eaten: source.whole ? Math.round(eaten) : eaten,
      goal: source.goal(plan),
      unit: text.units[key],
    }
  })
}