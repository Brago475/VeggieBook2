import { useState } from 'react'
import { finishActivity, type ActivityEntry } from '../api/activity/activityApi'
import type { Plan } from '../api/common/superTrackerApi'
import type { DayEntry, Meal } from '../api/food/foodLogApi'
import { copyPlan } from '../api/plan/planApi'
import { ActivityPage } from '../components/activity/ActivityPage'
import { AddFood } from '../components/food/AddFood'
import { AddVegetables } from '../components/food/AddVegetables'
import { EditEntry } from '../components/food/EditEntry'
import { Today } from '../components/home/Today'
import { PlanBanner } from '../components/plan/PlanBanner'
import { PlanDayView } from '../components/plan/PlanDayView'
import type { TodayData } from '../hooks/home/useToday'
import { partOfDayAt, timedMinutes } from '../utils/activityText'

// App Home Page: the day, or the plan view for a day after today, and the
// screens it opens (Add food, Edit food, quick vegetables, Activity).
// Finish on Home's Now card ends the activity with its timed minutes.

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

  async function finishRunning(e: ActivityEntry) {
    try {
      await finishActivity(
        e.id,
        e.startedAt ? timedMinutes(e.startedAt, Date.now()) : undefined,
        e.startedAt ? partOfDayAt(new Date(e.startedAt)) : undefined,
      )
    } finally {
      await activity.reload()
    }
  }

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
      <ActivityPage
        date={planning ? today : date}
        day={activity.day}
        error={activity.error}
        weighInDue={weighInDue}
        onWeighIn={onWeighIn}
        onReload={() => void activity.reload()}
        onBack={close}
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
      onOpenActivity={() => setScreen({ kind: 'activity' })}
      onFinishActivity={(e) => void finishRunning(e)}
      onWeighIn={onWeighIn}
    />
  )
}