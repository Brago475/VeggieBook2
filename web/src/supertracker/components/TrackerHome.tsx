import { useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import type { DayEntry, Meal } from '../api/foodLogApi'
import type { Plan, Profile } from '../api/superTrackerApi'
import { useActivityDay } from '../hooks/useActivityDay'
import { useDay } from '../hooks/useDay'
import { useWeighIns } from '../hooks/useWeighIns'
import { ST_TRACKER } from '../strings/tracker'
import { dayLabel, todayKey } from '../utils/dates'
import { AddActivity } from './AddActivity'
import { AddFood } from './AddFood'
import { AddVegetables } from './AddVegetables'
import { EditEntry } from './EditEntry'
import { FoodLookup } from './FoodLookup'
import { MyPlan } from './MyPlan'
import { ProgressTab } from './ProgressTab'
import { RecipeBrowser } from './RecipeBrowser'
import { TabBar, type Tab } from './TabBar'
import { Today } from './Today'
import '../styles/today.css'
import '../styles/tools.css'
import '../styles/combos.css'
import '../styles/lookup.css'
import '../styles/activity.css'
import '../styles/progress.css'

// SuperTracker2 after setup: the Today, Look up, Recipes, Progress and My
// plan tabs, Add food, Edit food, Add activity and the quick vegetables
// shortcut, for the day being viewed. A weigh-in reloads the plan.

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

export function TrackerHome({ profile, plan, onEdit, onWeightChanged }: Props) {
  const t = useStrings(ST_TRACKER)
  const [tab, setTab] = useState<Tab>('today')
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [date, setDate] = useState(() => todayKey())
  const day = useDay(date)
  const activity = useActivityDay(date)
  const weigh = useWeighIns()
  const home = () => setScreen({ kind: 'home' })
  const dayName = dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()

  const w = weigh.data
  const weighInDue = w !== null && w.thisWeek === null && date >= w.weekStart && date <= w.weekEnd

  if (screen.kind === 'food') {
    return (
      <AddFood
        date={date}
        dayName={dayName}
        initialMeal={screen.meal}
        onAdded={() => void day.reload()}
        onDone={home}
      />
    )
  }

  if (screen.kind === 'edit') {
    return (
      <EditEntry
        key={screen.entry.id}
        entry={screen.entry}
        onSaved={() => {
          void day.reload()
          home()
        }}
        onCancel={home}
      />
    )
  }

  if (screen.kind === 'vegetables') {
    return (
      <AddVegetables
        date={date}
        plan={plan}
        totals={day.day?.totals ?? null}
        onAdded={() => void day.reload()}
        onDone={home}
      />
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

  return (
    <div className="st2-home">
      <TabBar value={tab} onChange={setTab} />
      {tab === 'today' ? (
        <Today
          date={date}
          plan={plan}
          day={day.day}
          error={day.error}
          activity={activity.day}
          activityError={activity.error}
          weighInDue={weighInDue}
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
      ) : tab === 'lookup' ? (
        <FoodLookup date={date} dayName={dayName} onAdded={() => void day.reload()} />
      ) : tab === 'recipes' ? (
        <RecipeBrowser
          date={date}
          dayName={dayName}
          plan={plan}
          totals={day.day?.totals ?? null}
          onAdded={() => void day.reload()}
        />
      ) : tab === 'progress' ? (
        <ProgressTab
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