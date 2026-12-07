import { useState, type ReactNode } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { NO_AMOUNTS, type DayEntry, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { copyPlan } from '@web/supertracker/api/plan/planApi'
import { ActivityPage } from '@web/supertracker/components/activity/ActivityPage'
import { AddFood } from '@web/supertracker/components/food/AddFood'
import { AddVegetables } from '@web/supertracker/components/food/AddVegetables'
import { EditEntry } from '@web/supertracker/components/food/EditEntry'
import { PlanBanner } from '@web/supertracker/components/plan/PlanBanner'
import { PlanDayView } from '@web/supertracker/components/plan/PlanDayView'
import { useSuperTracker } from '@web/supertracker/hooks/common/useSuperTracker'
import { useToday } from '@web/supertracker/hooks/home/useToday'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { dayLabel } from '@web/supertracker/utils/dates'
import { DayPanel } from '../../components/today/DayPanel'
import { EatColumn } from '../../components/today/EatColumn'
import { MoveColumn } from '../../components/today/MoveColumn'
import '@web/supertracker/styles/supertracker.css'
import '@web/supertracker/styles/home/today.css'
import '@web/supertracker/styles/common/tools.css'
import '@web/supertracker/styles/food/combos.css'
import '@web/supertracker/styles/food/lookup.css'
import '@web/supertracker/styles/plan/planner.css'
import '../../styles/today/page.css'

// Desktop Today (wider than 900px): the green day panel, then the Eat and
// Move columns. Days after today show the shared plan view in the Eat
// column, without what the panel already shows. Until the account has a
// plan, the shared screens show instead (fallback). Same data as the app
// (useToday).

type Props = {
  onLookup: () => void
  fallback: ReactNode
}

type Screen =
  | { kind: 'none' }
  | { kind: 'food'; meal: Meal }
  | { kind: 'edit'; entry: DayEntry }
  | { kind: 'vegetables' }
  | { kind: 'activity' }

export function TodayDesk({ onLookup, fallback }: Props) {
  const t = useStrings(ST_TRACKER)
  const { state } = useSuperTracker()
  const data = useToday()
  const [screen, setScreen] = useState<Screen>({ kind: 'none' })
  const close = () => setScreen({ kind: 'none' })

  if (state.status === 'loading' || state.status === 'guest' || state.status === 'error') return <>{fallback}</>
  const plan = state.me.plan
  if (!state.me.profile || !plan) return <>{fallback}</>

  const { date, today, planning, target, day, activity, planDay, todayPlan, totals, reloadFood } = data
  const dayName = dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()
  const activityDate = planning ? today : date

  if (screen.kind === 'food') {
    return (
      <div className="st2 is-site stw-screen">
        <AddFood date={date} dayName={dayName} initialMeal={screen.meal} target={target} onAdded={reloadFood} onDone={close} />
      </div>
    )
  }

  if (screen.kind === 'edit') {
    return (
      <div className="st2 is-site stw-screen">
        <EditEntry
          key={screen.entry.id}
          entry={screen.entry}
          target={target}
          onSaved={() => {
            reloadFood()
            close()
          }}
          onCancel={close}
        />
      </div>
    )
  }

  if (screen.kind === 'vegetables') {
    return (
      <div className="st2 is-site stw-screen">
        <AddVegetables date={date} plan={plan} totals={totals} target={target} onAdded={reloadFood} onDone={close} />
      </div>
    )
  }

  if (screen.kind === 'activity') {
    return (
      <div className="st2 is-site stw-screen">
        <ActivityPage
          date={activityDate}
          day={activity.day}
          error={activity.error}
          onReload={() => void activity.reload()}
          onBack={() => {
            void activity.reload()
            close()
          }}
        />
      </div>
    )
  }

  const banner =
    date === today && todayPlan.day ? (
      <PlanBanner
        day={todayPlan.day}
        onLog={async (meal) => {
          await todayPlan.log(meal)
          await day.reload()
        }}
        onHide={todayPlan.hide}
      />
    ) : null

  return (
    <div className="stw-today">
      <DayPanel
        date={date}
        today={today}
        plan={plan}
        totals={totals ?? NO_AMOUNTS}
        onDateChange={data.setDate}
        onSearch={onLookup}
        onMeal={(meal) => setScreen({ kind: 'food', meal })}
      />

      {planning ? (
        <section className="stw-lane st2">
          <PlanDayView
            date={date}
            plan={plan}
            day={planDay.day}
            error={planDay.error}
            bare
            onDateChange={data.setDate}
            onRetry={() => void planDay.reload()}
            onAddFood={(meal) => setScreen({ kind: 'food', meal })}
            onQuickVegetables={() => setScreen({ kind: 'vegetables' })}
            onRemove={(id) => void planDay.remove(id)}
            onEdit={(entry) => setScreen({ kind: 'edit', entry })}
            onCopy={async (toDate) => {
              const res = await copyPlan(date, toDate)
              if (toDate === today) await todayPlan.reload()
              return res.copied
            }}
          />
        </section>
      ) : (
        <EatColumn
          date={date}
          plan={plan}
          day={day.day}
          error={day.error}
          banner={banner}
          onRetry={() => void day.reload()}
          onChanged={() => void day.reload()}
          onAddFood={(meal) => setScreen({ kind: 'food', meal })}
          onEdit={(entry) => setScreen({ kind: 'edit', entry })}
          onRemove={(id) => void day.remove(id)}
        />
      )}

      <MoveColumn
        date={activityDate}
        today={today}
        activity={activity.day}
        error={activity.error}
        onReload={() => void activity.reload()}
        onOpenActivity={() => setScreen({ kind: 'activity' })}
      />
    </div>
  )
}