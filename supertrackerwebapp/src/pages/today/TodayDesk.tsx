import { useState, type ReactNode } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { NO_AMOUNTS, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { AddFood } from '@web/supertracker/components/food/AddFood'
import { useSuperTracker } from '@web/supertracker/hooks/common/useSuperTracker'
import { useToday } from '@web/supertracker/hooks/home/useToday'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { dayLabel } from '@web/supertracker/utils/dates'
import { DayPanel } from '../../components/today/DayPanel'
import '@web/supertracker/styles/supertracker.css'
import '@web/supertracker/styles/home/today.css'
import '@web/supertracker/styles/common/tools.css'
import '@web/supertracker/styles/food/combos.css'
import '@web/supertracker/styles/food/lookup.css'
import '../../styles/today/page.css'

// Desktop Today (wider than 900px): the green day panel, then the Eat and
// Move columns. Until the account has a plan, the shared screens show
// instead (fallback). Same data as the app (useToday).

type Props = {
  onLookup: () => void
  fallback: ReactNode
}

export function TodayDesk({ onLookup, fallback }: Props) {
  const t = useStrings(ST_TRACKER)
  const { state } = useSuperTracker()
  const data = useToday()
  const [meal, setMeal] = useState<Meal | null>(null)

  if (state.status === 'loading' || state.status === 'guest' || state.status === 'error') return <>{fallback}</>
  const plan = state.me.plan
  if (!state.me.profile || !plan) return <>{fallback}</>

  const dayName = dayLabel(data.date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()

  if (meal !== null) {
    return (
      <div className="st2 is-site stw-screen">
        <AddFood
          date={data.date}
          dayName={dayName}
          initialMeal={meal}
          target={data.target}
          onAdded={data.reloadFood}
          onDone={() => setMeal(null)}
        />
      </div>
    )
  }

  return (
    <div className="stw-today">
      <DayPanel
        date={data.date}
        today={data.today}
        plan={plan}
        totals={data.totals ?? NO_AMOUNTS}
        onDateChange={data.setDate}
        onSearch={onLookup}
        onMeal={setMeal}
      />
    </div>
  )
}