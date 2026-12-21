import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Plan } from '../../api/common/superTrackerApi'
import type { Amounts } from '../../api/food/foodLogApi'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { count } from '../../utils/format'
import { MACRO_COLORS } from '../../utils/macroColors'

// Calories, protein, carbs and saturated fat against the plan, with a thin
// bar each. Protein counts toward its minimum; the others are limits and
// turn red when passed.

type Props = {
  plan: Plan
  totals: Amounts
}

export function MacroRow({ plan, totals }: Props) {
  const L = useStrings(ST_LOOKUP)
  const items = [
    { key: 'kcal', label: L.macroCal, have: totals.kcal, goal: plan.calories, unit: '', tone: MACRO_COLORS.kcal, limit: true },
    { key: 'protein', label: L.macroProtein, have: totals.proteinG, goal: plan.proteinGrams.min, unit: 'g', tone: MACRO_COLORS.protein, limit: false },
    { key: 'carbs', label: L.macroCarbs, have: totals.carbsG, goal: plan.carbsGrams.max, unit: 'g', tone: MACRO_COLORS.carbs, limit: true },
    { key: 'satfat', label: L.macroSatFat, have: totals.satFatG, goal: plan.limits.saturatedFatG, unit: 'g', tone: MACRO_COLORS.satFat, limit: true },
  ]

  return (
    <ul className="st2-lu-macros">
      {items.map((x) => {
        const pct = x.goal > 0 ? Math.min(100, Math.round((x.have / x.goal) * 100)) : 0
        const over = x.limit && x.goal > 0 && x.have > x.goal
        return (
          <li
            key={x.key}
            className={over ? 'st2-lu-macro is-over' : 'st2-lu-macro'}
            style={{ '--tone': x.tone, '--pct': pct } as CSSProperties}
          >
            <span className="st2-lu-macro-name">{x.label}</span>
            <span className="st2-lu-macro-num">
              <strong>{count(x.have)}</strong> / {count(x.goal)}
              {x.unit ? ` ${x.unit}` : ''}
            </span>
            <span className="st2-lu-macro-bar" aria-hidden="true">
              <i />
            </span>
          </li>
        )
      })}
    </ul>
  )
}