import { CarrotIcon, ForkKnifeIcon, GrainsIcon, OrangeSliceIcon, type Icon } from '@phosphor-icons/react'
import { Beef, Milk, type LucideIcon } from 'lucide-react'
import type { FoodTone } from '../../utils/foodCategories'

// Icon for a food's group on Look up cards: Phosphor Regular, with Lucide
// for milk and beef. Size comes from the caller's CSS.

const PHOSPHOR: Partial<Record<FoodTone, Icon>> = {
  vegetables: CarrotIcon,
  fruits: OrangeSliceIcon,
  grains: GrainsIcon,
  other: ForkKnifeIcon,
}

const LUCIDE: Partial<Record<FoodTone, LucideIcon>> = {
  dairy: Milk,
  protein: Beef,
}

export function FoodToneIcon({ tone }: { tone: FoodTone }) {
  const Line = LUCIDE[tone]
  if (Line) return <Line aria-hidden="true" strokeWidth={1.75} style={{ fill: 'none', stroke: 'currentColor' }} />
  const Glyph = PHOSPHOR[tone] ?? ForkKnifeIcon
  return <Glyph weight="regular" aria-hidden="true" style={{ fill: 'currentColor', stroke: 'none' }} />
}