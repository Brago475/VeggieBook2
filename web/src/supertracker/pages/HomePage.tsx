import { useState } from 'react'
import { finishActivity, startActivity, type ActivityEntry } from '../api/activity/activityApi'
import type { Plan } from '../api/common/superTrackerApi'
import type { DayEntry, Meal } from '../api/food/foodLogApi'
import { copyPlan } from '../api/plan/planApi'
import { ActivityPage } from '../components/activity/ActivityPage'
import { AddFood } from '../components/food/AddFood'
import { AddVegetables } from '../components/food/AddVegetables'
import { EditEntry } from '../components/food/EditEntry'
import { Today } from '../components/home/Today'
import { PlanBanner } from '../components/plan/PlanBanner'
import { PlanCopy } from '../components/plan/PlanCopy'
import type { TodayData } from '../hooks/home/useToday'
import { partOfDayAt, timedMinutes } from '../utils/activityText'

// App Home Page: every day, past, today or planned, in the same layout,
// and the screens it opens (Add food, Edit food, quick vegetables,
// Activity). A plan day shows the plan's food and adds Copy this plan.
// Activity shows the chosen day. Start on a not started activity (today
// only) begins it; Finish on a running activity ends it with its timed
// minutes. onAddFood (the app) sends Add food to Look up with the meal;
// without it (the website) Add food opens here.

type Props = {
  plan: Plan
  data: TodayData
  dayName: string
  weighInDue: boolean
  onWeighIn: () => void
  onAddFood?: (meal: Meal) => void
}

type Screen =
  | { kind: 'home' }
  | { kind: 'food'; meal: Meal }
  | { kind: 'vegetables' }
  | { kind: 'edit'; entry: DayEntry }
  | { kind: 'activity' }

export function HomePage({ plan, data, dayName, weighInDue, onWeighIn, onAddFood }: Props) {
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const close = () => setScreen({ kind: 'home' })
  const { date, setDate, today, planning, target, day, activity, planDay, todayPlan, totals, reloadFood } = data

  async function startPlanned(e: ActivityEntry) {
    try {
      await startActivity(e.id)
    } finally {
      await activity.reload()
    }
  }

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
        date={date}
        day={activity.day}
        error={activity.error}
        weighInDue={weighInDue}
        onWeighIn={onWeighIn}
        onReload={() => void activity.reload()}
        onBack={close}
      />
    )
  }

  // The day shown: the plan on a day after today, else the log.
  const shown = planning ? planDay : day

  const banner =
    !planning && date === today && todayPlan.day ? (
      <PlanBanner
        day={todayPlan.day}
        onLog={async (meal) => {
          await todayPlan.log(meal)
          await day.reload()
        }}
        onHide={todayPlan.hide}
      />
    ) : null

  const footer = planning ? (
    <PlanCopy
      date={date}
      hasFood={(planDay.day?.entries.length ?? 0) > 0}
      onCopy={async (toDate) => {
        const res = await copyPlan(date, toDate)
        if (toDate === today) await todayPlan.reload()
        return res.copied
      }}
    />
  ) : null

  return (
    <Today
      date={date}
      plan={plan}
      day={shown.day}
      error={shown.error}
      activity={activity.day}
      activityError={activity.error}
      weighInDue={weighInDue}
      planning={planning}
      planBanner={banner}
      planFooter={footer}
      onDateChange={setDate}
      onRetry={() => void shown.reload()}
      onChanged={() => void shown.reload()}
      onAddFood={(meal) => (onAddFood ? onAddFood(meal) : setScreen({ kind: 'food', meal }))}
      onQuickVegetables={() => setScreen({ kind: 'vegetables' })}
      onRemove={(id) => void shown.remove(id)}
      onEdit={(entry) => setScreen({ kind: 'edit', entry })}
      onOpenActivity={() => setScreen({ kind: 'activity' })}
      onStartActivity={(e) => void startPlanned(e)}
      onFinishActivity={(e) => void finishRunning(e)}
      onWeighIn={onWeighIn}
    />
  )
}