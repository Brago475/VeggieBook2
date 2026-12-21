import { useState } from 'react'
import type { Plan } from '../api/common/superTrackerApi'
import { NO_AMOUNTS, type Meal } from '../api/food/foodLogApi'
import type { Recipe } from '../api/recipes/recipesApi'
import { AddPanel } from '../components/lookup/AddPanel'
import type { LookupScreen } from '../components/lookup/lookupScreen'
import { LookupPopView } from '../components/lookup/LookupPopView'
import { MacroRow } from '../components/lookup/MacroRow'
import { PhoneSheet } from '../components/lookup/PhoneSheet'
import { PlatePanel } from '../components/lookup/PlatePanel'
import { isPopList, type Pop } from '../components/lookup/popScreen'
import { useFoodLists } from '../hooks/food/useFoodLists'
import type { useToday } from '../hooks/home/useToday'
import { useLookupAdd } from '../hooks/lookup/useLookupAdd'
import { mealNow } from '../utils/meals'
import '../styles/lookup/phone.css'

// Look up on the phone layout, shared by the app and the website at 900px
// and below: the Add food panel with the macros under the search, today's
// plate in 3D (drag to turn it, tap a section to lift it), the VeggieBook
// recipe card, and every food and option as a bottom sheet. Food goes to
// the chosen meal on the day shown, in the log or the plan (data.target).
// The meal starts on initialMeal (Home's Add food) or the time of day. A
// recipe opens in the Recipes section (onRecipe).

type Props = {
  plan: Plan
  data: ReturnType<typeof useToday>
  dayName: string
  initialMeal?: Meal | null
  onRecipe: (recipe: Recipe) => void
}

export function LookupPage({ plan, data, dayName, initialMeal, onRecipe }: Props) {
  const lists = useFoodLists()
  const [meal, setMeal] = useState<Meal>(() => initialMeal ?? mealNow())
  const [pop, setPop] = useState<Pop | null>(null)
  const totals = data.totals ?? NO_AMOUNTS

  function reload() {
    data.reloadFood()
    void lists.reload()
  }

  const adds = useLookupAdd({ date: data.date, dayName, meal, target: data.target, onAdded: reload })

  function open(next: LookupScreen) {
    adds.clear()
    if (next.kind === 'recipe') {
      setPop(null)
      onRecipe(next.recipe)
      return
    }
    if (next.kind === 'food') {
      setPop({ kind: 'food', id: next.id, back: null })
      return
    }
    if (isPopList(next.kind)) setPop({ kind: next.kind })
  }

  const node =
    pop === null ? null : (
      <LookupPopView
        pop={pop}
        date={data.date}
        dayName={dayName}
        meal={meal}
        plan={plan}
        totals={totals}
        target={data.target}
        lists={lists}
        adds={adds}
        onMeal={setMeal}
        onPop={setPop}
        onRecipe={onRecipe}
      />
    )

  return (
    <div className="st2-lu-phone">
      <AddPanel
        date={data.date}
        today={data.today}
        planning={data.planning}
        plan={plan}
        totals={totals}
        meal={meal}
        lists={lists}
        adds={adds}
        onMeal={setMeal}
        onDateChange={data.setDate}
        onOpen={open}
        phone={{
          macros: <MacroRow plan={plan} totals={totals} />,
          plate: <PlatePanel phone plan={plan} totals={data.totals} isToday={data.date === data.today} pop={null} />,
        }}
      />
      <PhoneSheet pop={node} onClose={() => setPop(null)} />
    </div>
  )
}