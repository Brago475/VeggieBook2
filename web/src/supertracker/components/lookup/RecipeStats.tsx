import { useStrings } from '../../../i18n/useStrings'
import type { Amounts } from '../../api/food/foodLogApi'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { count, tenth } from '../../utils/format'

// Four numbers for one serving of a recipe: calories, vegetables, fruits
// and how many it serves. Used on the card's hover panel and its back.

type Props = {
  per: Amounts
  serves: string
}

export function RecipeStats({ per, serves }: Props) {
  const L = useStrings(ST_LOOKUP)
  const items = [
    { label: L.statCal, value: String(count(per.kcal)) },
    { label: L.statVeg, value: L.cupsOf(String(tenth(per.vegetables))) },
    { label: L.statFruit, value: L.cupsOf(String(tenth(per.fruits))) },
    { label: L.statServes, value: serves || '-' },
  ]

  return (
    <span className="st2-rc-stats">
      {items.map((x) => (
        <span key={x.label} className="st2-rc-stat">
          <span>{x.label}</span>
          <strong>{x.value}</strong>
        </span>
      ))}
    </span>
  )
}