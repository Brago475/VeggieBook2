import { useEffect, useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import type { DayEntry, Meal } from '../api/food/foodLogApi'
import { LOG_TARGET, PLAN_TARGET } from '../api/food/foodTarget'
import { copyPlan } from '../api/plan/planApi'
import type { Plan, Profile } from '../api/common/superTrackerApi'
import { useActivityDay } from '../hooks/activity/useActivityDay'
import { useDay } from '../hooks/home/useDay'
import { useGoals } from '../hooks/goals/useGoals'
import { usePlanDay } from '../hooks/plan/usePlanDay'
import { useWeighIns } from '../hooks/progress/useWeighIns'
import { ST_GOALS } from '../strings/goals/goals'
import { ST_TRACKER } from '../strings/common/tracker'
import { dayLabel, todayKey } from '../utils/dates'
import { goalTitle } from '../utils/goalText'
import { AddActivity } from '../components/activity/AddActivity'
import { AddFood } from '../components/food/AddFood'
import { AddGoal } from '../components/goals/AddGoal'
import { AddVegetables } from '../components/food/AddVegetables'
import { EditEntry } from '../components/food/EditEntry'
import { FoodLookup } from '../components/food/FoodLookup'
import { GoalDetail } from '../components/goals/GoalDetail'
import { MyPlan } from '../components/plan/MyPlan'
import { PlanBanner } from '../components/plan/PlanBanner'
import { PlanDayView } from '../components/plan/PlanDayView'
import { ProgressTab } from '../components/progress/ProgressTab'
import { RecipeBrowser } from '../components/recipes/RecipeBrowser'
import { ReportsScreen } from '../components/reports/ReportsScreen'
import { TabBar, type Tab } from '../components/shell/TabBar'
import { Today } from '../components/home/Today'
import '../styles/home/today.css'
import '../styles/common/tools.css'
import '../styles/food/combos.css'
import '../styles/food/lookup.css'
import '../styles/activity/activity.css'
import '../styles/progress/progress.css'
import '../styles/goals/goals.css'
import '../styles/reports/reports.css'
import '../styles/plan/planner.css'

// SuperTracker2 after setup: the Today, Look up, Recipes, Progress and My
// plan tabs, plus the full screens (Add food, Edit food, Add activity,
// quick vegetables, Add a goal, a goal's check-in and My reports). Days
// after today are plans: food screens then write to the plan (PLAN_TARGET)
// instead of the log. Today shows the banner for today's plan.
//
// The app keeps the tab here and shows TabBar. The website passes the tab
// in (tab, onTabChange), hides TabBar, and also treats Reports as a tab.
// Changing the tab closes any open full screen.

export type TrackerTab = Tab | 'reports'

type Props = {
  profile: Profile
  plan: Plan
  onEdit: () => void
  onWeightChanged: () => Promise<void>
  tab?: TrackerTab
  onTabChange?: (tab: TrackerTab) => void
  hideTabBar?: boolean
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

export function TrackerHome({
  profile,
  plan,
  onEdit,
  onWeightChanged,
  tab: tabProp,
  onTabChange,
  hideTabBar = false,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const g = useStrings(ST_GOALS)
  const [ownTab, setOwnTab] = useState<Tab>('today')
  const tab: TrackerTab = tabProp ?? ownTab
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [screenTab, setScreenTab] = useState<TrackerTab>(tab)
  const [date, setDate] = useState(() => todayKey())
  const today = todayKey()
  const planning = date > today
  const target = planning ? PLAN_TARGET : LOG_TARGET

  // A new tab closes any open full screen.
  if (screenTab !== tab) {
    setScreenTab(tab)
    setScreen({ kind: 'home' })
  }

  const day = useDay(planning ? today : date)
  const activity = useActivityDay(planning ? today : date)
  const planDay = usePlanDay(planning ? date : null)
  const todayPlan = usePlanDay(today)
  const weigh = useWeighIns()
  const goals = useGoals()
  const home = () => setScreen({ kind: 'home' })
  const dayName = dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()
  const reloadGoals = goals.reload

  function changeTab(next: Tab) {
    if (onTabChange) onTabChange(next)
    else setOwnTab(next)
  }

  function openReports() {
    if (onTabChange) onTabChange('reports')
    else setScreen({ kind: 'reports' })
  }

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

  // Website only: Reports is its own section; Back returns to Progress.
  if (tab === 'reports') {
    return <ReportsScreen units={profile.units} onBack={() => changeTab('progress')} />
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
      {!hideTabBar && <TabBar value={tab} onChange={changeTab} />}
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
            onWeighIn={() => changeTab('progress')}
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
          onOpenReports={openReports}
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