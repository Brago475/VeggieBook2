import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts, Meal } from '@web/supertracker/api/food/foodLogApi'
import { MacroTiles } from '@web/supertracker/components/home/MacroTiles'
import { ST_PLANNER } from '@web/supertracker/strings/plan/planner'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { addDays, dayLabel, longDate } from '@web/supertracker/utils/dates'
import { PanelAddFood } from './PanelAddFood'
import { PanelGauge } from './PanelGauge'
import { PanelGroups } from './PanelGroups'
import { PanelWeek } from './PanelWeek'
import '@web/supertracker/styles/home/home.css'
import '../../styles/today/panel.css'

// The green day panel: date and day arrows, calorie gauge, macro tubes,
// week rings, food groups and Add food. Plans go up to 14 days ahead and
// carry the Plan tag.

type Props = {
  date: string
  today: string
  plan: Plan
  totals: Amounts
  onDateChange: (date: string) => void
  onSearch: () => void
  onMeal: (meal: Meal) => void
}

export function DayPanel({ date, today, plan, totals, onDateChange, onSearch, onMeal }: Props) {
  const t = useStrings(ST_TRACKER)
  const p = useStrings(ST_PLANNER)
  const lastDay = addDays(today, 14)

  return (
    <aside className="stw-panel">
      <header className="stw-top">
        <div className="stw-top-text">
          <span className="stw-kicker">{longDate(date, t.locale)}</span>
          <h1 className="stw-title">
            {dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday })}
            {date > today && <span className="stw-plan-tag">{p.planTag}</span>}
          </h1>
        </div>
        <div className="stw-arrows">
          <button type="button" className="stw-arrow" aria-label={t.prevDay} onClick={() => onDateChange(addDays(date, -1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="stw-arrow"
            aria-label={t.nextDay}
            disabled={date >= lastDay}
            onClick={() => onDateChange(addDays(date, 1))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </header>

      <PanelGauge plan={plan} totals={totals} />
      <MacroTiles plan={plan} totals={totals} />
      <PanelWeek
        date={date}
        today={today}
        lastDay={lastDay}
        plan={plan}
        dayKcal={totals.kcal}
        onDateChange={onDateChange}
      />
      <PanelGroups plan={plan} totals={totals} />
      <div className="stw-push" />
      <PanelAddFood onSearch={onSearch} onMeal={onMeal} />
    </aside>
  )
}