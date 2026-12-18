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
import { MacroRow } from '../../components/lookup/MacroRow'
import { PlatePanel } from '../../components/lookup/PlatePanel'
import { CombosPop } from '../../components/lookup/pop/CombosPop'
import { ComparePop } from '../../components/lookup/pop/ComparePop'
import { FavoritesPop } from '../../components/lookup/pop/FavoritesPop'
import { FoodPop } from '../../components/lookup/pop/FoodPop'
import { MinePop } from '../../components/lookup/pop/MinePop'
import { PastPop } from '../../components/lookup/pop/PastPop'
import { PhoneSheet } from '../../components/lookup/pop/PhoneSheet'
import { isPopList, type Pop } from '../../components/lookup/pop/popScreen'
import { RecipesPop } from '../../components/lookup/pop/RecipesPop'
import { useLookupAdd } from '../../hooks/useLookupAdd'
import '@web/supertracker/styles/supertracker.css'
import '@web/supertracker/styles/home/home.css'
import '@web/supertracker/styles/common/tools.css'
import '@web/supertracker/styles/food/combos.css'
import '@web/supertracker/styles/food/lookup.css'
import '@web/supertracker/styles/lookup/lookupHome.css'
import '../../styles/today/page.css'
import '../../styles/lookup/page.css'
import '../../styles/lookup/phone.css'

// Website Look up. Wide (more than 900px): the Add food panel and today's
// plate side by side, with foods and every option in a pop-up over the
// plate. Phone (phone): one column with the macros under the search, the
// plate between the foods and the recipe card, and pop-ups as bottom
// sheets. A recipe opens in the Recipes section (onRecipe). Food goes to the
// chosen meal on the day shown, in the log or the plan, the same as the app
// (useToday). Until the account has a plan, the shared screens show instead
// (fallback).

type Props = {
  phone: boolean
  onRecipe: (recipe: Recipe) => void
  fallback: ReactNode
}

export function LookupDesk({ phone, onRecipe, fallback }: Props) {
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

  function popNode(p: Pop): ReactNode {
    const close = () => setPop(null)
    const shared = { date: data.date, dayName, meal, target: data.target, onMeal: setMeal, onClose: close }

    if (p.kind === 'food') {
      const back = p.back
      return (
        <FoodPop
          key={`food-${p.id}`}
          {...shared}
          id={p.id}
          plan={plan!}
          totals={data.totals ?? NO_AMOUNTS}
          onAdded={(message) => {
            adds.added(message)
            close()
          }}
          onBack={back ? () => setPop({ kind: back }) : undefined}
          onFavorite={() => void lists.reload()}
        />
      )
    }
    if (p.kind === 'recipes') {
      return (
        <RecipesPop
          key="recipes"
          meal={meal}
          onMeal={setMeal}
          onAdd={adds.addRecipe}
          onOpen={(recipe) => {
            close()
            onRecipe(recipe)
          }}
          onClose={close}
        />
      )
    }
    if (p.kind === 'favorites') {
      return (
        <FavoritesPop
          key="favorites"
          items={lists.favorites}
          error={lists.error}
          busyId={adds.busyId}
          meal={meal}
          onMeal={setMeal}
          onOpen={(id) => open({ kind: 'food', id, from: 'favorites' })}
          onAdd={(hit) => void adds.quickAdd(hit)}
          onClose={close}
        />
      )
    }
    if (p.kind === 'past') return <PastPop key="past" {...shared} onAdded={adds.added} />
    if (p.kind === 'combos') return <CombosPop key="combos" {...shared} onAdded={adds.added} />
    if (p.kind === 'compare') return <ComparePop key="compare" {...shared} recent={lists.recent} onAdded={adds.added} />
    return <MinePop key="mine" {...shared} onAdded={adds.added} />
  }

  const node = pop === null ? null : popNode(pop)
  const isToday = data.date === data.today
  const panelProps = {
    date: data.date,
    today: data.today,
    planning: data.planning,
    plan,
    totals: data.totals ?? NO_AMOUNTS,
    meal,
    lists,
    adds,
    onMeal: setMeal,
    onDateChange: data.setDate,
    onOpen: open,
  }

  if (phone) {
    return (
      <div className="stw-lu-phone">
        <AddPanel
          {...panelProps}
          phone={{
            macros: <MacroRow plan={plan} totals={data.totals ?? NO_AMOUNTS} />,
            plate: <PlatePanel phone plan={plan} totals={data.totals} isToday={isToday} pop={null} />,
          }}
        />
        <PhoneSheet pop={node} onClose={() => setPop(null)} />
      </div>
    )
  }

  return (
    <div className="stw-lu-fit">
      <div className="stw-lu">
        <AddPanel {...panelProps} />
        <PlatePanel plan={plan} totals={data.totals} isToday={isToday} pop={node} />
      </div>
    </div>
  )
}