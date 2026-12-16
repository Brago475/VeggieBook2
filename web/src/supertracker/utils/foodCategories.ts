// USDA food categories: the search chips, and the group color a category
// shows on Look up cards.

export const SEARCH_CHIPS = [
  'all',
  'vegetables',
  'fruits',
  'dairy',
  'protein',
  'breads_cereals',
  'pasta_rice',
  'mixed_meals',
  'snacks',
  'beverages',
  'sweets',
  'fast_foods',
  'additions',
]

export type FoodTone = 'vegetables' | 'fruits' | 'dairy' | 'protein' | 'grains' | 'other'

export function toneOf(category: string | null): FoodTone {
  switch (category) {
    case 'vegetables':
      return 'vegetables'
    case 'fruits':
      return 'fruits'
    case 'dairy':
      return 'dairy'
    case 'protein':
      return 'protein'
    case 'breads_cereals':
    case 'pasta_rice':
      return 'grains'
    default:
      return 'other'
  }
}