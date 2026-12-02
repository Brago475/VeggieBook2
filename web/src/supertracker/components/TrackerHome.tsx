import { useEffect, useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import type { DayEntry, Meal } from '../api/foodLogApi'
import { LOG_TARGET, PLAN_TARGET } from '../api/foodTarget'
import { copyPlan } from '../api/planApi'
import type { Plan, Profile } from '../api/superTrackerApi'
import { useActivityDay } from '../hooks/useActivityDay'
import { useDay } from '../hooks/useDay'
import { useGoals } from '../hooks/useGoals'
import { usePlanDay } from '../hooks/usePlanDay'
import { useWeighIns } from '../hooks/useWeighIns'
import { ST_GOALS } from '../strings/goals'
import { ST_TRACKER } from '../strings/tracker'
import { dayLabel, todayKey } from '../utils/dates'
import { goalTitle } from '../utils/goalText'
import { AddActivity } from './AddActivity'
import { AddFood } from './AddFood'
import { AddGoal } from './AddGoal'
import { AddVegetables } from './AddVegetables'
import { EditEntry } from './EditEntry'
import { FoodLookup } from './FoodLookup'
import { GoalDetail } from './GoalDetail'
import { MyPlan } from './MyPlan'
import { PlanBanner } from './PlanBanner'
import { PlanDayView } from './PlanDayView'
import { ProgressTab } from './ProgressTab'
import { RecipeBrowser } from './RecipeBrowser'
import { ReportsScreen } from './ReportsScreen'
import { TabBar, type Tab } from './TabBar'
import { Today } from './Today'
import '../styles/today.css'
import '../styles/tools.css'
import '../styles/combos.css'
import '../styles/lookup.css'
import '../styles/activity.css'
import '../styles/progress.css'
import '../styles/goals.css'
import '../styles/reports.css'
import '../styles/planner.css'

// SuperTracker2 after setup: the Today, Look up, Recipes, Progress and My
// plan tabs, plus the full screens (Add food, Edit food, Add activity,
// quick vegetables, Add a goal, a goal's check-in and My reports). Days
// after today are plans: food screens then write to the plan (PLAN_TARGET)
// instead of the log. Today shows the banner for today's plan.

type Props = {
  profile: Profile
  plan: Plan
  onEdit: () => void
  onWeightChanged: () => Promise<void>
}

type Screen =
  | { kind: 'home' }
  | { kind: 'food'; meal: Meal }
  | { kind: 'vegetables' }
  | { kind: 'edit'; entry: DayEntry }
  | { kind: 'activity' }
  | { kind: 'addGoal' }
  | { kind: 'goal'; id: number }
  | { kind: 'reports' }

export function TrackerHome({ profile, plan, onEdit, onWeightChanged }: Props) {
  const t = useStrings(ST_TRACKER)
  const g = useStrings(ST_GOALS)
  const [tab, setTab] = useState<Tab>('today')
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [date, setDate] = useState(() => todayKey())
  const today = todayKey()
  const planning = date > today
  const target = planning ? PLAN_TARGET : LOG_TARGET

  const day = useDay(planning ? today : date)
  const activity = useActivityDay(planning ? today : date)
  const planDay = usePlanDay(planning ? date : null)
  const todayPlan = usePlanDay(today)
  const weigh = useWeighIns()
  const goals = useGoals()
  const home = () => setScreen({ kind: 'home' })
  const dayName = dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()
  const reloadGoals = goals.reload

  const totals = planning ? (planDay.day?.totals ?? null) : (day.day?.totals ?? null)
  const reloadFood = () => {
    if (planning) void planDay.reload()
    else void day.reload()
  }

  useEffect(() => {
    if (tab === 'progress') void reloadGoals()
  }, [tab, reloadGoals])

  const w = weigh.data
  const weighInDue = w !== null && w.thisWeek === null && date >= w.weekStart && date <= w.weekEnd

  if (screen.kind === 'food') {
    return (
      <AddFood
        date={date}
        dayName={dayName}
        initialMeal={screen.meal}
        target={target}
        onAdded={reloadFood}
        onDone={home}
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
          home()
        }}
        onCancel={home}
      />
    )
  }

  if (screen.kind === 'vegetables') {
    return (
      <AddVegetables date={date} plan={plan} totals={totals} target={target} onAdded={reloadFood} onDone={home} />
    )
  }

  if (screen.kind === 'activity') {
    return (
      <AddActivity
        date={date}
        dayName={dayName}
        week={activity.day?.week ?? null}
        onAdded={() => void activity.reload()}
        onDone={home}
      />
    )
  }

  if (screen.kind === 'reports') {
    return <ReportsScreen units={profile.units} onBack={home} />
  }

  if (screen.kind === 'addGoal' && goals.data) {
    return <AddGoal goals={goals.data} onAdd={goals.add} onDone={home} />
  }

  if (screen.kind === 'goal') {
    const goal = goals.data?.active.find((x) => x.id === screen.id)
    if (goal) {
      const goalTarget = goal.presetKey
        ? (goals.data?.presets.find((p) => p.key === goal.presetKey)?.target ?? null)
        : null
      return (
        <GoalDetail
          goal={goal}
          title={goalTitle(g, goal.presetKey, goal.customText, goalTarget)}
          today={today}
          onBack={home}
          onToggle={(d, done) => goals.setDay(goal.id, d, done)}
          onComplete={async () => {
            await goals.complete(goal.id)
            home()
          }}
          onRemove={async () => {
            await goals.remove(goal.id)
            home()
          }}
        />
      )
    }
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
    <div className="st2-home">
      <TabBar value={tab} onChange={setTab} />
      {tab === 'today' ? (
        planning ? (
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
        ) : (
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
            onWeighIn={() => setTab('progress')}
          />
        )
      ) : tab === 'lookup' ? (
        <FoodLookup date={date} dayName={dayName} target={target} onAdded={reloadFood} />
      ) : tab === 'recipes' ? (
        <RecipeBrowser
          date={date}
          dayName={dayName}
          plan={plan}
          totals={totals}
          target={target}
          onAdded={reloadFood}
        />
      ) : tab === 'progress' ? (
        <ProgressTab
          today={today}
          onOpenReports={() => setScreen({ kind: 'reports' })}
          goals={goals.data}
          goalsError={goals.error}
          onRetryGoals={() => void goals.reload()}
          onAddGoal={() => setScreen({ kind: 'addGoal' })}
          onOpenGoal={(id) => setScreen({ kind: 'goal', id })}
          weighIns={weigh.data}
          error={weigh.error}
          units={profile.units}
          onRetry={() => void weigh.reload()}
          onSave={async (kg) => {
            await weigh.save(kg)
            await onWeightChanged()
          }}
          onEdit={async (id, kg) => {
            await weigh.edit(id, kg)
            await onWeightChanged()
          }}
          onRemove={async (id) => {
            await weigh.remove(id)
            await onWeightChanged()
          }}
        />
      ) : (
        <MyPlan profile={profile} plan={plan} onEdit={onEdit} />
      )}
    </div>
  )
}