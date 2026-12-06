import { useStrings } from '../../../i18n/useStrings'
import type { Units } from '../../api/common/superTrackerApi'
import type { WeighIns } from '../../api/progress/weighInApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { addDays, shortDate } from '../../utils/dates'
import { displayWeight } from '../../utils/units'

// The last 4 weeks, oldest first: weighed in, this week, or missed.

type Props = {
  data: WeighIns
  units: Units
  locale: string
}

export function WeighInCalendar({ data, units, locale }: Props) {
  const p = useStrings(ST_PROGRESS)
  const unit = units === 'us' ? p.lb : p.kg
  const byWeek = new Map(data.entries.map((e) => [e.weekStart, e]))
  const weeks = [-21, -14, -7, 0].map((days) => addDays(data.weekStart, days))

  return (
    <div className="st2-wi-cal-wrap">
      <p className="st2-wi-label">{p.calendarTitle}</p>
      <ol className="st2-wi-cal">
        {weeks.map((week) => {
          const entry = byWeek.get(week)
          const now = week === data.weekStart
          const state = entry ? 'is-done' : now ? 'is-now' : 'is-missed'
          return (
            <li key={week} className={`st2-wi-week ${state}`}>
              <span className="st2-wi-week-date">{shortDate(week, locale)}</span>
              <span className="st2-wi-week-val">
                {entry ? `${displayWeight(entry.weightKg, units)} ${unit}` : now ? p.weekNow : p.weekMissed}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}