import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { toneOf, type FoodTone } from '@web/supertracker/utils/foodCategories'
import { PLATE_TONES, type PlateKey } from '../components/lookup/plate/plateShape'
import { MACRO_COLORS } from './macroColors'

// Food group color of a food and the four rings in the food pop-up: calories,
// the food's group (carbs when it has none), protein and saturated fat.

type GroupTone = 'vegetables' | 'fruits' | 'dairy' | 'grains'

const TONE_KEY: Record<FoodTone, PlateKey | null> = {
  vegetables: 'veg',
  fruits: 'fruit',
  dairy: 'dairy',
  protein: 'prot',
  grains: 'grain',
  other: null,
}

const GROUP_FIELD: Record<GroupTone, 'vegetables' | 'fruits' | 'dairy' | 'wholeGrains'> = {
  vegetables: 'vegetables',
  fruits: 'fruits',
  dairy: 'dairy',
  grains: 'wholeGrains',
}

export type Ring = {
  key: string
  label: string
  now: number
  add: number
  goal: number
  unit: string
  color: string
  limit: boolean
  whole: boolean
}

export type RingNames = {
  cal: string
  protein: string
  carbs: string
  satFat: string
  groups: Record<GroupTone, { name: string; unit: string }>
}

export function foodTone(categories: string[]): FoodTone {
  return toneOf(categories.find((c) => c !== 'recipe_ingredients') ?? null)
}

export function toneColors(tone: FoodTone): { fill: string; tint: string } {
  const key = TONE_KEY[tone]
  return key ? { fill: PLATE_TONES[key].fill, tint: PLATE_TONES[key].tint } : { fill: '#6d6e71', tint: '#eceeeb' }
}

function isGroup(tone: FoodTone): tone is GroupTone {
  return tone in GROUP_FIELD
}

export function popRings(plan: Plan, totals: Amounts, adds: Amounts, tone: FoodTone, names: RingNames): Ring[] {
  const rings: Ring[] = [
    { key: 'kcal', label: names.cal, now: totals.kcal, add: adds.kcal, goal: plan.calories, unit: '', color: MACRO_COLORS.kcal, limit: true, whole: true },
  ]
  if (isGroup(tone)) {
    const field = GROUP_FIELD[tone]
    rings.push({
      key: 'group',
      label: names.groups[tone].name,
      now: totals[field],
      add: adds[field],
      goal: plan.servings[field].min,
      unit: names.groups[tone].unit,
      color: toneColors(tone).fill,
      limit: false,
      whole: false,
    })
  } else {
    rings.push({ key: 'carbs', label: names.carbs, now: totals.carbsG, add: adds.carbsG, goal: plan.carbsGrams.max, unit: 'g', color: MACRO_COLORS.carbs, limit: true, whole: true })
  }
  rings.push(
    { key: 'protein', label: names.protein, now: totals.proteinG, add: adds.proteinG, goal: plan.proteinGrams.min, unit: 'g', color: MACRO_COLORS.protein, limit: false, whole: true },
    { key: 'satfat', label: names.satFat, now: totals.satFatG, add: adds.satFatG, goal: plan.limits.saturatedFatG, unit: 'g', color: MACRO_COLORS.satFat, limit: true, whole: false },
  )
  return rings
}