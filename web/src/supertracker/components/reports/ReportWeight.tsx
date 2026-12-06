import { useStrings } from '../../../i18n/useStrings'
import type { Report } from '../../api/reports/reportsApi'
import type { Units } from '../../api/common/superTrackerApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate } from '../../utils/dates'
import { displayWeight } from '../../utils/units'

// Weigh-ins in the range as a line, with the first and latest weights.

type Props = {
  report: Report
  units: Units
}

const W = 300
const H = 90
const PAD = 8

export function ReportWeight({ report, units }: Props) {
  const r = useStrings(ST_REPORTS)
  const p = useStrings(ST_PROGRESS)
  const t = useStrings(ST_TRACKER)
  const unit = units === 'us' ? p.lb : p.kg
  const values = report.weights.map((w) => displayWeight(w.weightKg, units))

  let points: [number, number][] = []
  if (values.length >= 2) {
    const low = Math.min(...values) - 1
    const high = Math.max(...values) + 1
    points = values.map((v, i) => [
      PAD + (i * (W - 2 * PAD)) / (values.length - 1),
      PAD + ((high - v) / (high - low)) * (H - 2 * PAD),
    ])
  }

  const first = report.weights[0]
  const latest = report.weights[report.weights.length - 1]

  return (
    <section className="st2-plan-section">
      <h2 className="st2-plan-h2">{r.weightTitle}</h2>
      {report.weights.length === 0 ? (
        <p className="st2-hint">{r.noWeight}</p>
      ) : (
        <>
          {points.length > 0 && (
            <svg
              className="st2-rep-line"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`${r.weightTitle}: ${values.join(', ')} ${unit}`}
            >
              <polyline points={points.map(([x, y]) => `${x},${y}`).join(' ')} />
              {points.map(([x, y], i) => (
                <circle key={report.weights[i].date} cx={x} cy={y} r={3} />
              ))}
            </svg>
          )}
          <dl className="st2-summary">
            <div className="st2-summary-row">
              <dt>
                {r.first} ({shortDate(first.date, t.locale)})
              </dt>
              <dd>
                {displayWeight(first.weightKg, units)} {unit}
              </dd>
            </div>
            {report.weights.length > 1 && (
              <div className="st2-summary-row">
                <dt>
                  {r.latest} ({shortDate(latest.date, t.locale)})
                </dt>
                <dd>
                  {displayWeight(latest.weightKg, units)} {unit}
                </dd>
              </div>
            )}
          </dl>
        </>
      )}
      <p className="st2-hint">{r.weightNote}</p>
    </section>
  )
}