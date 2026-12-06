import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Units } from '../../api/common/superTrackerApi'
import { BODY_WEIGHT_PLANNER_URL, getWeightManager, type WeightManager } from '../../api/progress/weightManagerApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_WEIGHT } from '../../strings/progress/weightManager'
import { shortDate, todayKey } from '../../utils/dates'
import { count } from '../../utils/format'
import { displayWeight } from '../../utils/units'
import '../../styles/progress/weightManager.css'

// My Weight Manager: weekly weigh-ins next to average calories and activity
// minutes, pointers, and a link to the NIH Body Weight Planner for goal
// weights. Charts reuse the report styles (styles/reports.css).

type Props = {
  units: Units
  onBack: () => void
}

const W = 300
const H = 90
const PAD = 8

export function WeightManagerScreen({ units, onBack }: Props) {
  const m = useStrings(ST_WEIGHT)
  const p = useStrings(ST_PROGRESS)
  const t = useStrings(ST_TRACKER)
  const [weeks, setWeeks] = useState(12)
  const [data, setData] = useState<WeightManager | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    setData(null)
    setError(null)
    getWeightManager(todayKey(), weeks)
      .then((res) => live && setData(res))
      .catch((err) => live && setError(err instanceof Error && err.message ? err.message : m.loadFailed))
    return () => {
      live = false
    }
  }, [weeks, attempt, m.loadFailed])

  const unit = units === 'us' ? p.lb : p.kg

  function body(d: WeightManager) {
    const n = d.weeks.length
    const xAt = (i: number) => (n > 1 ? PAD + (i * (W - 2 * PAD)) / (n - 1) : W / 2)

    const weighed = d.weeks
      .map((w, i) => (w.weightKg === null ? null : { i, value: displayWeight(w.weightKg, units) }))
      .filter((x): x is { i: number; value: number } => x !== null)
    let points: [number, number][] = []
    if (weighed.length > 0) {
      const low = Math.min(...weighed.map((x) => x.value)) - 1
      const high = Math.max(...weighed.map((x) => x.value)) + 1
      points = weighed.map((x) => [xAt(x.i), PAD + ((high - x.value) / (high - low)) * (H - 2 * PAD)])
    }

    const kcalTop = Math.max(d.calorieGoal, ...d.weeks.map((w) => w.avgKcal ?? 0)) * 1.1
    const minTop = Math.max(d.activityGoal, ...d.weeks.map((w) => w.countedMinutes)) * 1.1

    const latest = [...d.weeks].reverse().find((w) => w.weightKg !== null) ?? null
    const logged = d.weeks.filter((w) => w.avgKcal !== null)
    const avgKcal = logged.length > 0 ? logged.reduce((s, w) => s + (w.avgKcal ?? 0), 0) / logged.length : null
    const avgMin = d.weeks.reduce((s, w) => s + w.countedMinutes, 0) / Math.max(1, n)

    const ends = (
      <div className="st2-rep-ends" aria-hidden="true">
        <span>{shortDate(d.weeks[0].weekStart, t.locale)}</span>
        <span>{shortDate(d.weeks[n - 1].weekStart, t.locale)}</span>
      </div>
    )

    return (
      <>
        <section className="st2-plan-section">
          <h2 className="st2-plan-h2">{m.weightTitle}</h2>
          {points.length === 0 ? (
            <p className="st2-hint">{m.noWeight}</p>
          ) : (
            <>
              <svg
                className="st2-rep-line"
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`${m.weightTitle}: ${weighed.map((x) => x.value).join(', ')} ${unit}`}
              >
                {points.length > 1 && <polyline points={points.map(([x, y]) => `${x},${y}`).join(' ')} />}
                {points.map(([x, y], i) => (
                  <circle key={weighed[i].i} cx={x} cy={y} r={3} />
                ))}
              </svg>
              {ends}
            </>
          )}
        </section>

        <section className="st2-plan-section">
          <h2 className="st2-plan-h2">{m.caloriesTitle}</h2>
          <div className="st2-rep-chart" role="img" aria-label={m.caloriesTitle}>
            <span className="st2-rep-goal" style={{ bottom: `${(d.calorieGoal / kcalTop) * 100}%` }} />
            {d.weeks.map((w) => (
              <span
                key={w.weekStart}
                className={`st2-rep-bar${w.avgKcal === null ? ' is-empty' : ''}`}
                style={w.avgKcal === null ? undefined : { height: `${Math.max(2, (w.avgKcal / kcalTop) * 100)}%` }}
                title={`${m.weekOf} ${shortDate(w.weekStart, t.locale)}: ${
                  w.avgKcal === null ? m.notLogged : `${count(w.avgKcal)} ${m.cal}`
                }`}
              />
            ))}
          </div>
          {ends}
          <p className="st2-hint">{m.caloriesNote}</p>
        </section>

        <section className="st2-plan-section">
          <h2 className="st2-plan-h2">{m.activityTitle}</h2>
          <div className="st2-rep-chart" role="img" aria-label={m.activityTitle}>
            <span className="st2-rep-goal" style={{ bottom: `${(d.activityGoal / minTop) * 100}%` }} />
            {d.weeks.map((w) => (
              <span
                key={w.weekStart}
                className={`st2-rep-bar${w.countedMinutes === 0 ? ' is-empty' : ''}`}
                style={w.countedMinutes === 0 ? undefined : { height: `${(w.countedMinutes / minTop) * 100}%` }}
                title={`${m.weekOf} ${shortDate(w.weekStart, t.locale)}: ${count(w.countedMinutes)} ${m.min}`}
              />
            ))}
          </div>
          {ends}
          <p className="st2-hint">{m.activityNote}</p>
        </section>

        <section className="st2-plan-section">
          <h2 className="st2-plan-h2">{m.summaryTitle}</h2>
          <dl className="st2-summary">
            <div className="st2-summary-row">
              <dt>{m.latestWeight}</dt>
              <dd>
                {latest && latest.weightKg !== null
                  ? `${displayWeight(latest.weightKg, units)} ${unit} (${shortDate(latest.weekStart, t.locale)})`
                  : m.none}
              </dd>
            </div>
            <div className="st2-summary-row">
              <dt>{m.avgCalories}</dt>
              <dd>{avgKcal === null ? m.none : `${count(avgKcal)} ${m.cal}`}</dd>
            </div>
            <div className="st2-summary-row">
              <dt>{m.avgMinutes}</dt>
              <dd>
                {count(avgMin)} {m.min}
              </dd>
            </div>
          </dl>
        </section>
      </>
    )
  }

  return (
    <div className="st2-rep">
      <button type="button" className="st2-meal-copy st2-rep-back" onClick={onBack}>
        ← {m.back}
      </button>
      <h2 className="st2-plan-h2">{m.title}</h2>
      <p className="st2-hint">{m.intro}</p>

      <div className="st2-rep-chips" role="group" aria-label={m.title}>
        {[12, 26].map((n) => (
          <button
            key={n}
            type="button"
            className={`st2-chip${weeks === n ? ' is-on' : ''}`}
            aria-pressed={weeks === n}
            onClick={() => setWeeks(n)}
          >
            {n === 12 ? m.weeks12 : m.weeks26}
          </button>
        ))}
      </div>

      {error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{error}</p>
          <button type="button" className="st2-guide" onClick={() => setAttempt((a) => a + 1)}>
            {m.retry}
          </button>
        </div>
      ) : data === null ? (
        <p className="st2-hint">{m.loading}</p>
      ) : (
        body(data)
      )}

      <section className="st2-plan-section">
        <h2 className="st2-plan-h2">{m.tipsTitle}</h2>
        <ul className="st2-wm-tips">
          {m.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="st2-wm-goal">
        <h2 className="st2-plan-h2">{m.goalTitle}</h2>
        <p>{m.goalText}</p>
        <p>{m.goalStep}</p>
        <a className="st2-secondary st2-wm-link" href={BODY_WEIGHT_PLANNER_URL} target="_blank" rel="noopener noreferrer">
          {m.goalLink} ↗
        </a>
        <p className="st2-hint">{m.goalCare}</p>
      </section>
    </div>
  )
}