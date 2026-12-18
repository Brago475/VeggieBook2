import type { LookupOption } from '@web/supertracker/components/lookup/LookupOptions'

// What the pop-up over the plate shows: a food (back is the list it was
// opened from, if any) or one of the options.

export type PopList = LookupOption

export type Pop = { kind: 'food'; id: number; back: PopList | null } | { kind: PopList }

const LISTS: string[] = ['recipes', 'past', 'favorites', 'mine', 'combos', 'compare']

export function isPopList(kind: string): kind is PopList {
  return LISTS.includes(kind)
}

export const OPTION_COLORS: Record<LookupOption, string> = {
  recipes: '#c8650c',
  past: '#2f7fc4',
  favorites: '#c79a00',
  mine: '#3f8f24',
  combos: '#5b3f95',
  compare: '#d63a2f',
}