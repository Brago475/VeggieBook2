import { useStrings } from '../../../i18n/useStrings'
import { PLAN_DAYS } from '../../api/plan/planApi'
import { ST_PLANNER } from '../../strings/plan/planner'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, dayLabel, longDate, todayKey } from '../../utils/dates'
import '../../styles/common/daynav.css'

// The day being viewed, with arrows to step back and forward. Days after
// today are plans, up to 14 days ahead.

type Props = {
  date: string
  onChange: (date: string) => void
}

export function DayNav({ date, onChange }: Props) {
  const t = useStrings(ST_TRACKER)
  const p = useStrings(ST_PLANNER)
  const today = todayKey()
  const last = addDays(today, PLAN_DAYS)
  const planning = date > today
  const label = dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday })
  const showDate = label !== longDate(date, t.locale)

  return (
    <header className="st2-daynav">
      <button
        type="button"
        className="st2-daynav-btn"
        aria-label={t.prevDay}
        onClick={() => onChange(addDays(date, -1))}
      >
        ‹
      </button>
      <div className="st2-daynav-text">
        <h1 className="library-title st2-title">
          {label}
          {planning && <span className="st2-plan-tag">{p.planTag}</span>}
        </h1>
        {showDate && <p className="st2-hint">{longDate(date, t.locale)}</p>}
      </div>
      <button
        type="button"
        className="st2-daynav-btn"
        aria-label={t.nextDay}
        disabled={date >= last}
        onClick={() => onChange(addDays(date, 1))}
      >
        ›
      </button>
    </header>
  )
}