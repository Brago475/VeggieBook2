import { useState, type ReactNode } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { NO_AMOUNTS, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { useSuperTracker } from '@web/supertracker/hooks/common/useSuperTracker'
import { useFoodLists } from '@web/supertracker/hooks/food/useFoodLists'
import { useToday } from '@web/supertracker/hooks/home/useToday'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { dayLabel } from '@web/supertracker/utils/dates'
import { mealNow } from '@web/supertracker/utils/meals'
import { AddPanel } from '../../components/lookup/AddPanel'
import type { LookupScreen } from '../../components/lookup/lookupScreen'
import { LookupSub } from '../../components/lookup/LookupSub'
import { PlatePanel } from '../../components/lookup/PlatePanel'
import { useLookupAdd } from '../../hooks/useLookupAdd'
import '@web/supertracker/styles/supertracker.css'
import '@web/supertracker/styles/home/home.css'
import '@web/supertracker/styles/common/tools.css'
import '@web/supertracker/styles/food/combos.css'
import '@web/supertracker/styles/food/lookup.css'
import '@web/supertracker/styles/lookup/lookupHome.css'
import '../../styles/today/page.css'
import '../../styles/lookup/page.css'

// Desktop Look up (wider than 900px): the Add food panel and today's plate
// side by side. A food or an option opens in the left column; a recipe
// opens in the Recipes section (onRecipe). Food goes to the chosen meal on
// the day shown, in the log or the plan, the same as the app (useToday).
// Until the account has a plan, the shared screens show instead (fallback).

type Props = {
  onRecipe: (recipe: Recipe) => void
  fallback: ReactNode
}

export function LookupDesk({ onRecipe, fallback }: Props) {
  const t = useStrings(ST_TRACKER)
  const { state } = useSuperTracker()
  const data = useToday()
  const lists = useFoodLists()
  const [meal, setMeal] = useState<Meal>(() => mealNow())
  const [screen, setScreen] = useState<LookupScreen>({ kind: 'home' })
  const dayName = dayLabel(data.date, t.locale, { today: t.today, yesterday: t.yesterday }).toLowerCase()

  function reload() {
    data.reloadFood()
    void lists.reload()
  }

  const adds = useLookupAdd({ date: data.date, dayName, meal, target: data.target, onAdded: reload })

  if (state.status !== 'ready') return <>{fallback}</>
  const plan = state.me.plan
  if (!state.me.profile || !plan) return <>{fallback}</>

  function open(next: LookupScreen) {
    adds.clear()
    if (next.kind === 'recipe') {
      onRecipe(next.recipe)
      return
    }
    setScreen(next)
  }

  return (
    <div className="stw-lu-fit">
      <div className="stw-lu">
        {screen.kind === 'home' || screen.kind === 'recipe' ? (
          <AddPanel
            date={data.date}
            today={data.today}
            planning={data.planning}
            plan={plan}
            totals={data.totals ?? NO_AMOUNTS}
            meal={meal}
            lists={lists}
            adds={adds}
            onMeal={setMeal}
            onDateChange={data.setDate}
            onOpen={open}
          />
        ) : (
          <LookupSub
            screen={screen}
            date={data.date}
            dayName={dayName}
            meal={meal}
            plan={plan}
            totals={data.totals}
            target={data.target}
            lists={lists}
            adds={adds}
            onMeal={setMeal}
            onScreen={setScreen}
            onOpen={open}
            onAdded={reload}
          />
        )}
        <PlatePanel plan={plan} totals={data.totals} isToday={data.date === data.today} />
      </div>
    </div>
  )
}