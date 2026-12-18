import { useContext, useEffect, useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import type { Plan, Profile } from '../api/common/superTrackerApi'
import type { Meal } from '../api/food/foodLogApi'
import { FoodLookup } from '../components/food/FoodLookup'
import { AddGoal } from '../components/goals/AddGoal'
import { GoalDetail } from '../components/goals/GoalDetail'
import { MyPlan } from '../components/plan/MyPlan'
import { ProgressTab } from '../components/progress/ProgressTab'
import { RecipeBrowser } from '../components/recipes/RecipeBrowser'
import { ReportsScreen } from '../components/reports/ReportsScreen'
import { TabBar, type Tab } from '../components/shell/TabBar'
import { useGoals } from '../hooks/goals/useGoals'
import { useToday } from '../hooks/home/useToday'
import { useWeighIns } from '../hooks/progress/useWeighIns'
import { ShellBarContext } from '../hooks/shell/useShellBar'
import { ST_GOALS } from '../strings/goals/goals'
import { ST_TRACKER } from '../strings/common/tracker'
import { dayLabel } from '../utils/dates'
import { goalTitle } from '../utils/goalText'
import { HomePage } from './HomePage'
import { LookupPage } from './LookupPage'
import '../styles/home/today.css'
import '../styles/common/tools.css'
import '../styles/food/combos.css'
import '../styles/food/lookup.css'
import '../styles/activity/activity.css'
import '../styles/progress/progress.css'
import '../styles/goals/goals.css'
import '../styles/reports/reports.css'
import '../styles/plan/planner.css'

// SuperTracker2 after setup: picks the page for the current section.
// useToday holds the chosen day, shared by Home, Look up and Recipes so the
// day and its totals load once. Progress keeps its full screens here (Add a
// goal, a goal's check-in, My reports) until it gets its own page.
//
// The app and the website pass the tab in from the address. The website
// also treats Reports as a tab. Changing the tab closes any open full screen.
// editInFrame: the frame's top bar holds My plan's Edit (the app).
// Look up: the app (inside the frame) uses LookupPage, and Home's Add food
// opens it on the meal tapped (lookupMeal, cleared on leaving Look up); the
// website keeps Food-A-Pedia and its own Add food until its Look up is built.
// openRecipeId: the website's Look up opens Recipes on one recipe.

export type TrackerTab = Tab | 'reports'

type Props = {
  profile: Profile
  plan: Plan
  onEdit: () => void
  onWeightChanged: () => Promise<void>
  tab?: TrackerTab
  onTabChange?: (tab: TrackerTab) => void
  hideTabBar?: boolean
  editInFrame?: boolean
  openRecipeId?: number | null
}

type Screen = { kind: 'none' } | { kind: 'addGoal' } | { kind: 'goal'; id: number } | { kind: 'reports' }

export function TrackerHome({
  profile,
  plan,
  onEdit,
  onWeightChanged,
  tab: tabProp,
  onTabChange,
  hideTabBar = false,
  editInFrame = false,
  openRecipeId = null,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const g = useStrings(ST_GOALS)
  const { inFrame } = useContext(ShellBarContext)
  const [ownTab, setOwnTab] = useState<Tab>('today')
  const tab: TrackerTab = tabProp ?? ownTab
  const [screen, setScreen] = useState<Screen>({ kind: 'none' })
  const [screenTab, setScreenTab] = useState<TrackerTab>(tab)
  const [lookupMeal, setLookupMeal] = useState<Meal | null>(null)

  // A new tab closes any open full screen. Leaving Look up drops the meal
  // that Home's Add food passed in.
  if (screenTab !== tab) {
    setScreenTab(tab)
    setScreen({ kind: 'none' })
    if (tab !== 'lookup') setLookupMeal(null)
  }

  const day = useToday()
  const weigh = useWeighIns()
  const goals = useGoals()
  const close = () => setScreen({ kind: 'none' })
  const dayName = dayLabel(day.date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()
  const reloadGoals = goals.reload

  function changeTab(next: Tab) {
    if (onTabChange) onTabChange(next)
    else setOwnTab(next)
  }

  function openReports() {
    if (onTabChange) onTabChange('reports')
    else setScreen({ kind: 'reports' })
  }

  function addFromHome(meal: Meal) {
    setLookupMeal(meal)
    changeTab('lookup')
  }

  useEffect(() => {
    if (tab === 'progress') void reloadGoals()
  }, [tab, reloadGoals])

  const w = weigh.data
  const weighInDue = w !== null && w.thisWeek === null && day.date >= w.weekStart && day.date <= w.weekEnd

  if (screen.kind === 'reports') {
    return <ReportsScreen units={profile.units} onBack={close} />
  }

  if (screen.kind === 'addGoal' && goals.data) {
    return <AddGoal goals={goals.data} onAdd={goals.add} onDone={close} />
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
          today={day.today}
          onBack={close}
          onToggle={(d, done) => goals.setDay(goal.id, d, done)}
          onComplete={async () => {
            await goals.complete(goal.id)
            close()
          }}
          onRemove={async () => {
            await goals.remove(goal.id)
            close()
          }}
        />
      )
    }
  }

  // Website only: Reports is its own section; Back returns to Progress.
  if (tab === 'reports') {
    return <ReportsScreen units={profile.units} onBack={() => changeTab('progress')} />
  }

  return (
    <div className="st2-home">
      {!hideTabBar && <TabBar value={tab} onChange={changeTab} />}
      {tab === 'today' ? (
        <HomePage
          plan={plan}
          data={day}
          dayName={dayName}
          weighInDue={weighInDue}
          onWeighIn={() => changeTab('progress')}
          onAddFood={inFrame ? addFromHome : undefined}
        />
      ) : tab === 'lookup' ? (
        inFrame ? (
          <LookupPage
            date={day.date}
            today={day.today}
            dayName={dayName}
            plan={plan}
            totals={day.totals}
            target={day.target}
            initialMeal={lookupMeal}
            onAdded={day.reloadFood}
          />
        ) : (
          <FoodLookup date={day.date} dayName={dayName} target={day.target} onAdded={day.reloadFood} />
        )
      ) : tab === 'recipes' ? (
        <RecipeBrowser
          key={openRecipeId ?? 'list'}
          date={day.date}
          dayName={dayName}
          plan={plan}
          totals={day.totals}
          target={day.target}
          initialRecipeId={openRecipeId}
          onAdded={day.reloadFood}
        />
      ) : tab === 'progress' ? (
        <ProgressTab
          today={day.today}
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
        <MyPlan profile={profile} plan={plan} onEdit={editInFrame ? undefined : onEdit} />
      )}
    </div>
  )
}