import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { count, tenth } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../strings/lookup'

// Four numbers for one serving of a recipe: calories, vegetables, fruits
// and how many it serves. Used on the card's hover panel and its back.

type Props = {
  per: Amounts
  serves: string
}

export function RecipeStats({ per, serves }: Props) {
  const items = [
    { label: LOOKUP.statCal, value: String(count(per.kcal)) },
    { label: LOOKUP.statVeg, value: LOOKUP.cupsOf(String(tenth(per.vegetables))) },
    { label: LOOKUP.statFruit, value: LOOKUP.cupsOf(String(tenth(per.fruits))) },
    { label: LOOKUP.statServes, value: serves || '-' },
  ]

  return (
    <span className="stw-rc-stats">
      {items.map((x) => (
        <span key={x.label} className="stw-rc-stat">
          <span>{x.label}</span>
          <strong>{x.value}</strong>
        </span>
      ))}
    </span>
  )
}