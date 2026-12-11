import { useStrings } from '../../../i18n/useStrings'
import type { Amounts } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count } from '../../utils/format'
import { percent, stage } from '../../utils/stages'
import { MacroTiles } from './MacroTiles'

// Calories left as a half gauge colored by stage, eaten and goal with a
// status pill, and the protein, carbs and fat tiles. A plan day passes its
// own words for "left" and "eaten".

const ARC = 'M 20 120 A 100 100 0 0 1 220 120'

type Props = {
  plan: Plan
  totals: Amounts
  leftLabel?: string
  eatenLabel?: string
}

export function CalorieCard({ plan, totals, leftLabel, eatenLabel }: Props) {
  const t = useStrings(ST_TRACKER)
  const goal = plan.calories
  const eaten = totals.kcal
  const left = goal - eaten
  const pct = percent(eaten, goal)
  const st = stage(eaten, goal)
  const label = left >= 0 ? (leftLabel ?? t.caloriesLeft) : t.caloriesOver
  const status =
    st === 'over'
      ? t.statusOver
      : eaten >= goal && goal > 0
        ? t.statusDone
        : st === 'near'
          ? t.statusNear
          : st === 'mid'
            ? t.statusMid
            : t.statusLow

  return (
    <section className="st2h-cal" data-stage={st}>
      <div className="st2h-gauge" role="img" aria-label={`${count(Math.abs(left))} ${label}`}>
        <svg viewBox="0 0 240 130" aria-hidden="true">
          <path className="st2h-gauge-track" d={ARC} />
          {pct > 0 && (
            <path className="st2h-gauge-fill" d={ARC} pathLength={100} strokeDasharray={`${pct} 100`} />
          )}
        </svg>
        <div className="st2h-gauge-text" aria-hidden="true">
          <span className="st2h-gauge-num">{count(Math.abs(left))}</span>
          <span className="st2h-gauge-label">{label}</span>
        </div>
      </div>

      <div className="st2h-cal-ends">
        <span>
          <strong>{count(eaten)}</strong> {eatenLabel ?? t.eaten}
        </span>
        <span className="st2h-cal-status">{status}</span>
        <span>
          <strong>{count(goal)}</strong> {t.goalWord}
        </span>
      </div>

      <MacroTiles plan={plan} totals={totals} />
    </section>
  )
}