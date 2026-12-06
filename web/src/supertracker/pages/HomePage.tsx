import { useState } from 'react'
import type { Plan } from '../api/common/superTrackerApi'
import type { DayEntry, Meal } from '../api/food/foodLogApi'
import { copyPlan } from '../api/plan/planApi'
import { AddActivity } from '../components/activity/AddActivity'
import { AddFood } from '../components/food/AddFood'
import { AddVegetables } from '../components/food/AddVegetables'
import { EditEntry } from '../components/food/EditEntry'
import { Today } from '../components/home/Today'
import { PlanBanner } from '../components/plan/PlanBanner'
import { PlanDayView } from '../components/plan/PlanDayView'
import type { TodayData } from '../hooks/home/useToday'

// App Home: Today, or the plan view for a day after today, and the screens
// Home opens (Add food, Edit food, quick vegetables, Add activity).

type Props = {
  plan: Plan
  data: TodayData
  dayName: string
  weighInDue: boolean
  onWeighIn: () => void
}

type Screen =
  | { kind: 'home' }
  | { kind: 'food'; meal: Meal }
  | { kind: 'vegetables' }
  | { kind: 'edit'; entry: DayEntry }
  | { kind: 'activity' }

export function HomePage({ plan, data, dayName, weighInDue, onWeighIn }: Props) {
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const close = () => setScreen({ kind: 'home' })
  const { date, setDate, today, planning, target, day, activity, planDay, todayPlan, totals, reloadFood } = data

  if (screen.kind === 'food') {
    return (
      <AddFood
        date={date}
        dayName={dayName}
        initialMeal={screen.meal}
        target={target}
        onAdded={reloadFood}
        onDone={close}
      />
    )
  }

  if (screen.kind === 'edit') {
    return (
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
    )
  }

  if (screen.kind === 'vegetables') {
    return <AddVegetables date={date} plan={plan} totals={totals} target={target} onAdded={reloadFood} onDone={close} />
  }

  if (screen.kind === 'activity') {
    return (
      <AddActivity
        date={date}
        dayName={dayName}
        week={activity.day?.week ?? null}
        onAdded={() => void activity.reload()}
        onDone={close}
      />
    )
  }

  if (planning) {
    return (
      <PlanDayView
        date={date}
        plan={plan}
        day={planDay.day}
        error={planDay.error}
        onDateChange={setDate}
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
    <Today
      date={date}
      plan={plan}
      day={day.day}
      error={day.error}
      activity={activity.day}
      activityError={activity.error}
      weighInDue={weighInDue}
      planBanner={banner}
      onDateChange={setDate}
      onRetry={() => void day.reload()}
      onChanged={() => void day.reload()}
      onAddFood={(meal) => setScreen({ kind: 'food', meal })}
      onQuickVegetables={() => setScreen({ kind: 'vegetables' })}
      onRemove={(id) => void day.remove(id)}
      onEdit={(entry) => setScreen({ kind: 'edit', entry })}
      onActivityRetry={() => void activity.reload()}
      onAddActivity={() => setScreen({ kind: 'activity' })}
      onRemoveActivity={(id) => void activity.remove(id)}
      onEditActivity={activity.edit}
      onWeighIn={onWeighIn}
    />
  )
}