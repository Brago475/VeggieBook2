import { useStrings } from '../../../i18n/useStrings'
import { PLAN_DAYS } from '../../api/plan/planApi'
import { useFoodWeek } from '../../hooks/food/useFoodWeek'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, longDate, todayKey, weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { percent, stage } from '../../utils/stages'
import '../../styles/home/weekRings.css'

// The week as seven day rings under the day bar, Sunday to Saturday. Each
// ring fills toward the day's calorie goal and turns red when over. Tapping
// a day opens it; plans go up to 14 days ahead. Until the week loads, the
// days show as empty rings so the page does not shift.

type Props = {
  date: string
  goal: number
  dayKcal: number
  onChange: (date: string) => void
}

const R = 13
const LEN = 2 * Math.PI * R

// The seven days, Sunday first, of the week holding a day.
function weekOf(date: string): string[] {
  const [y, m, d] = date.split('-').map(Number)
  const start = addDays(date, -new Date(y, m - 1, d).getDay())
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function WeekRings({ date, goal, dayKcal, onChange }: Props) {
  const t = useStrings(ST_TRACKER)
  const week = useFoodWeek(date, dayKcal)
  const today = todayKey()
  const last = addDays(today, PLAN_DAYS)

  const loaded = week !== null && week.days.some((d) => d.date === date)
  const days = loaded
    ? week.days.map((d) => ({ date: d.date, kcal: d.totals.kcal }))
    : weekOf(date).map((d) => ({ date: d, kcal: 0 }))

  return (
    <ol className="st2wr">
      {days.map((d) => {
        const pct = percent(d.kcal, goal)
        const classes = ['st2wr-day']
        if (d.date === today) classes.push('is-today')
        if (d.date === date) classes.push('is-on')
        return (
          <li key={d.date}>
            <button
              type="button"
              className={classes.join(' ')}
              data-stage={stage(d.kcal, goal)}
              disabled={d.date > last}
              aria-label={`${longDate(d.date, t.locale)}, ${count(d.kcal)} ${t.cal}`}
              aria-current={d.date === date ? 'date' : undefined}
              onClick={() => onChange(d.date)}
            >
              <span className="st2wr-letter">{weekdayLetter(d.date, t.locale)}</span>
              <span className="st2wr-ring">
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <circle className="st2wr-track" cx="16" cy="16" r={R} />
                  {pct > 0 && (
                    <circle className="st2wr-fill" cx="16" cy="16" r={R} strokeDasharray={`${(LEN * pct) / 100} ${LEN}`} />
                  )}
                </svg>
                <span className="st2wr-num">{Number(d.date.slice(8, 10))}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}