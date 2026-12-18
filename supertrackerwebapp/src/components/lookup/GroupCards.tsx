import type { CSSProperties, ReactNode } from 'react'
import { GroupIcon } from '@web/supertracker/components/common/GroupIcons'
import { FoodToneIcon } from '@web/supertracker/components/lookup/FoodToneIcon'
import { LOOKUP } from '../../strings/lookup'
import { PLATE_TONES, formatAmount, type PlateGroup, type PlateKey } from './plate/plateShape'

// One card per food group under the plate: amount against the plan and
// what is left, in the group's color.

const ICONS: Record<PlateKey, ReactNode> = {
  fruit: <GroupIcon name="fruits" />,
  grain: <GroupIcon name="wholeGrains" />,
  veg: <GroupIcon name="vegetables" />,
  prot: <FoodToneIcon tone="protein" />,
  dairy: <GroupIcon name="dairy" />,
}

export function GroupCards({ groups }: { groups: PlateGroup[] }) {
  return (
    <ul className="stw-lu-groups">
      {groups.map((g) => {
        const done = g.goal > 0 && g.eaten >= g.goal
        const left = Math.max(0, g.goal - g.eaten)
        return (
          <li
            key={g.key}
            className={done ? 'stw-lu-group is-done' : 'stw-lu-group'}
            style={{ '--tone': PLATE_TONES[g.key].fill } as CSSProperties}
          >
            <span className="stw-lu-group-top">
              <span className="stw-lu-group-name">{g.name}</span>
              <span className="stw-lu-group-icon" aria-hidden="true">
                {done ? (
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  ICONS[g.key]
                )}
              </span>
            </span>
            <span className="stw-lu-group-amt">
              <strong>{formatAmount(g.eaten)}</strong>
              <span>
                {LOOKUP.of} {formatAmount(g.goal)} {g.unit}
              </span>
            </span>
            <span className="stw-lu-group-foot">{done ? LOOKUP.goalReached : LOOKUP.toGo(formatAmount(left), g.unit)}</span>
          </li>
        )
      })}
    </ul>
  )
}