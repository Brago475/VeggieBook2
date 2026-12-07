import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { count } from '@web/supertracker/utils/format'
import { percent, stage } from '@web/supertracker/utils/stages'

// Half-ring calorie gauge for the day panel: calories left (or over),
// eaten, goal and a status label.

type Props = {
  plan: Plan
  totals: Amounts
}

const ARC = 'M20 120 A100 100 0 0 1 220 120'
const ARC_LEN = Math.PI * 100

export function PanelGauge({ plan, totals }: Props) {
  const t = useStrings(ST_TRACKER)
  const goal = plan.calories
  const eaten = totals.kcal
  const left = goal - eaten
  const pct = percent(eaten, goal)
  const st = stage(eaten, goal)

  const status =
    st === 'over'
      ? t.statusOver
      : pct >= 100
        ? t.statusDone
        : st === 'near'
          ? t.statusNear
          : st === 'mid'
            ? t.statusMid
            : t.statusLow

  return (
    <section className="stw-gauge" data-stage={st}>
      <div className="stw-gauge-arc">
        <svg viewBox="0 0 240 132" aria-hidden="true">
          <path className="stw-gauge-track" d={ARC} />
          {pct > 0 && (
            <path className="stw-gauge-fill" d={ARC} strokeDasharray={`${(ARC_LEN * pct) / 100} ${ARC_LEN}`} />
          )}
        </svg>
        <div className="stw-gauge-text">
          <strong className="stw-gauge-num">{count(Math.abs(left))}</strong>
          <span className="stw-gauge-label">{left >= 0 ? t.caloriesLeft : t.caloriesOver}</span>
        </div>
      </div>
      <div className="stw-gauge-ends">
        <span>
          <strong>{count(eaten)}</strong> {t.eaten}
        </span>
        <span className="stw-gauge-status">{status}</span>
        <span>
          <strong>{count(goal)}</strong> {t.goalWord}
        </span>
      </div>
    </section>
  )
}