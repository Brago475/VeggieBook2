import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import { useFoodWeek } from '@web/supertracker/hooks/food/useFoodWeek'
import { count } from '@web/supertracker/utils/format'
import { percent, stage } from '@web/supertracker/utils/stages'
import { TODAY } from '../../strings/today'
import '../../styles/today/week.css'

// The week as seven day rings, Sunday to Saturday. Each ring fills toward
// the day's calorie goal and turns red when over. Tapping a day opens it.

type Props = {
  date: string
  today: string
  lastDay: string
  plan: Plan
  dayKcal: number
  onDateChange: (date: string) => void
}

const R = 15
const LEN = 2 * Math.PI * R

function dayNumber(key: string): number {
  return Number(key.slice(8, 10))
}

function weekday(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}

export function PanelWeek({ date, today, lastDay, plan, dayKcal, onDateChange }: Props) {
  const week = useFoodWeek(date, dayKcal)
  if (!week) return null

  const total = week.days.reduce((s, d) => s + d.totals.kcal, 0)

  return (
    <section className="stw-block">
      <p className="stw-head">
        <span>{TODAY.week}</span>
        <span className="stw-head-note">
          {count(total)} {TODAY.calSoFar}
        </span>
      </p>
      <ol className="stw-week">
        {week.days.map((d) => {
          const kcal = d.totals.kcal
          const pct = percent(kcal, plan.calories)
          const classes = ['stw-day']
          if (d.date === today) classes.push('is-today')
          if (d.date === date) classes.push('is-on')
          return (
            <li key={d.date}>
              <button
                type="button"
                className={classes.join(' ')}
                data-stage={stage(kcal, plan.calories)}
                disabled={d.date > lastDay}
                aria-label={`${d.date}, ${count(kcal)}`}
                aria-current={d.date === date ? 'date' : undefined}
                onClick={() => onDateChange(d.date)}
              >
                <span className="stw-day-letter">{TODAY.dayLetters[weekday(d.date)]}</span>
                <span className="stw-day-ring">
                  <svg viewBox="0 0 38 38" aria-hidden="true">
                    <circle className="stw-day-track" cx="19" cy="19" r={R} />
                    {pct > 0 && (
                      <circle
                        className="stw-day-fill"
                        cx="19"
                        cy="19"
                        r={R}
                        strokeDasharray={`${(LEN * pct) / 100} ${LEN}`}
                      />
                    )}
                  </svg>
                  <span className="stw-day-num">{dayNumber(d.date)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}