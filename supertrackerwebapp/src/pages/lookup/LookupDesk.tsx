import { useState, type ReactNode } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { NO_AMOUNTS, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { AddPanel } from '@web/supertracker/components/lookup/AddPanel'
import type { LookupScreen } from '@web/supertracker/components/lookup/lookupScreen'
import { LookupPopView } from '@web/supertracker/components/lookup/LookupPopView'
import { PlatePanel } from '@web/supertracker/components/lookup/PlatePanel'
import { isPopList, type Pop } from '@web/supertracker/components/lookup/popScreen'
import { useSuperTracker } from '@web/supertracker/hooks/common/useSuperTracker'
import { useFoodLists } from '@web/supertracker/hooks/food/useFoodLists'
import { useToday } from '@web/supertracker/hooks/home/useToday'
import { useLookupAdd } from '@web/supertracker/hooks/lookup/useLookupAdd'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { dayLabel } from '@web/supertracker/utils/dates'
import { mealNow } from '@web/supertracker/utils/meals'
import '@web/supertracker/styles/supertracker.css'
import '@web/supertracker/styles/home/home.css'
import '@web/supertracker/styles/common/tools.css'
import '@web/supertracker/styles/food/combos.css'
import '@web/supertracker/styles/food/lookup.css'
import '@web/supertracker/styles/lookup/lookupHome.css'
import '../../styles/today/page.css'
import '../../styles/lookup/page.css'

// Website Look up on wide screens (more than 900px): the Add food panel and
// today's plate side by side, with foods and every option in a pop-up over
// the plate. The pieces are shared with the app (web/src/supertracker);
// only this layout is website only. At 900px and below the website shows
// the shared LookupPage instead. A recipe opens in the Recipes section
// (onRecipe). Until the account has a plan, the shared screens show instead
// (fallback).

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
  const [pop, setPop] = useState<Pop | null>(null)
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
      setPop(null)
      onRecipe(next.recipe)
      return
    }
    if (next.kind === 'food') {
      setPop((cur) => ({ kind: 'food', id: next.id, back: cur && cur.kind !== 'food' ? cur.kind : null }))
      return
    }
    if (isPopList(next.kind)) setPop({ kind: next.kind })
  }

  const totals = data.totals ?? NO_AMOUNTS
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
    <div className="st2-lu-fit">
      <div className="st2-lu">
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
        />
        <PlatePanel plan={plan} totals={data.totals} isToday={data.date === data.today} pop={node} />
      </div>
    </div>
  )
}