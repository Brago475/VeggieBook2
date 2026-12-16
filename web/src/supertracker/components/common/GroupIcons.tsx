import { CarrotIcon, DropIcon, GrainsIcon, OrangeSliceIcon, type Icon } from '@phosphor-icons/react'
import { Milk } from 'lucide-react'
import { GROUP_KEYS } from '../../utils/groups'

// Icons for the five food groups, shared by Nutrition facts and the website
// day panel: Phosphor Regular, with Lucide's milk for dairy. Size comes from
// the caller's CSS.

export type GroupKey = (typeof GROUP_KEYS)[number]

const PHOSPHOR: Record<Exclude<GroupKey, 'dairy'>, Icon> = {
  vegetables: CarrotIcon,
  fruits: OrangeSliceIcon,
  wholeGrains: GrainsIcon,
  healthyFats: DropIcon,
}

export function GroupIcon({ name }: { name: GroupKey }) {
  if (name === 'dairy') {
    return <Milk aria-hidden="true" strokeWidth={1.75} style={{ fill: 'none', stroke: 'currentColor' }} />
  }
  const Glyph = PHOSPHOR[name]
  return <Glyph weight="regular" aria-hidden="true" style={{ fill: 'currentColor', stroke: 'none' }} />
}