import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTone } from '@web/supertracker/utils/foodCategories'

// Food group of a logged entry, from its own amounts: the group it gives the
// most of (protein grams counted as ounce equivalents, 7 g each). Small
// amounts count as no group.

const PROTEIN_G_PER_OZ = 7
const MIN_AMOUNT = 0.15

export function entryTone(a: Amounts): FoodTone {
  const scores: [FoodTone, number][] = [
    ['vegetables', a.vegetables],
    ['fruits', a.fruits],
    ['dairy', a.dairy],
    ['grains', a.wholeGrains],
    ['protein', a.proteinG / PROTEIN_G_PER_OZ],
  ]
  let best: [FoodTone, number] = ['other', MIN_AMOUNT]
  for (const s of scores) if (s[1] > best[1]) best = s
  return best[0]
}