import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Amounts } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count } from '../../utils/format'
import { stage } from '../../utils/stages'

// Protein, carbs and fat as capsule tiles. Protein counts toward its
// minimum; carbs and fat toward the top of their range.

type Props = {
  plan: Plan
  totals: Amounts
}

export function MacroTiles({ plan, totals }: Props) {
  const t = useStrings(ST_TRACKER)
  const tiles = [
    { key: 'protein', label: t.protein, have: totals.proteinG, goal: plan.proteinGrams.min, max: plan.proteinGrams.max },
    { key: 'carbs', label: t.carbs, have: totals.carbsG, goal: plan.carbsGrams.max, max: plan.carbsGrams.max },
    { key: 'fat', label: t.fat, have: totals.fatG, goal: plan.fatGrams.max, max: plan.fatGrams.max },
  ]

  return (
    <ul className="st2h-tiles">
      {tiles.map((x) => {
        const pct = x.goal > 0 ? Math.round((x.have / x.goal) * 100) : 0
        return (
          <li key={x.key} className="st2h-tile" data-stage={stage(x.have, x.goal, x.max)}>
            <span className="st2h-cap" aria-hidden="true">
              <span style={{ '--pct': Math.min(100, pct) } as CSSProperties} />
            </span>
            <strong className="st2h-tile-num">
              {count(x.have)} {t.grams}
            </strong>
            <span className="st2h-tile-name">{x.label}</span>
            <span className="st2h-pill">{pct}%</span>
          </li>
        )
      })}
    </ul>
  )
}