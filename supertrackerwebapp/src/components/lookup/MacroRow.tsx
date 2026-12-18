import type { CSSProperties } from 'react'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { count } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../strings/lookup'
import { MACRO_COLORS } from '../../utils/macroColors'

// Calories, protein, carbs and saturated fat against the plan, with a thin
// bar each. Protein counts toward its minimum; the others are limits and
// turn red when passed.

type Props = {
  plan: Plan
  totals: Amounts
}

export function MacroRow({ plan, totals }: Props) {
  const items = [
    { key: 'kcal', label: LOOKUP.macroCal, have: totals.kcal, goal: plan.calories, unit: '', tone: MACRO_COLORS.kcal, limit: true },
    { key: 'protein', label: LOOKUP.macroProtein, have: totals.proteinG, goal: plan.proteinGrams.min, unit: 'g', tone: MACRO_COLORS.protein, limit: false },
    { key: 'carbs', label: LOOKUP.macroCarbs, have: totals.carbsG, goal: plan.carbsGrams.max, unit: 'g', tone: MACRO_COLORS.carbs, limit: true },
    { key: 'satfat', label: LOOKUP.macroSatFat, have: totals.satFatG, goal: plan.limits.saturatedFatG, unit: 'g', tone: MACRO_COLORS.satFat, limit: true },
  ]

  return (
    <ul className="stw-lu-macros">
      {items.map((x) => {
        const pct = x.goal > 0 ? Math.min(100, Math.round((x.have / x.goal) * 100)) : 0
        const over = x.limit && x.goal > 0 && x.have > x.goal
        return (
          <li
            key={x.key}
            className={over ? 'stw-lu-macro is-over' : 'stw-lu-macro'}
            style={{ '--tone': x.tone, '--pct': pct } as CSSProperties}
          >
            <span className="stw-lu-macro-name">{x.label}</span>
            <span className="stw-lu-macro-num">
              <strong>{count(x.have)}</strong> / {count(x.goal)}
              {x.unit ? ` ${x.unit}` : ''}
            </span>
            <span className="stw-lu-macro-bar" aria-hidden="true">
              <i />
            </span>
          </li>
        )
      })}
    </ul>
  )
}