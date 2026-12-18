import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { DayTotals, Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { MealPills } from '@web/supertracker/components/common/MealPills'
import { FoodLookup } from '@web/supertracker/components/food/FoodLookup'
import { MyFoodsPanel } from '@web/supertracker/components/food/MyFoodsPanel'
import { CombosPanel } from '@web/supertracker/components/lookup/CombosPanel'
import { FoodCards } from '@web/supertracker/components/lookup/FoodCards'
import { FoodScreen } from '@web/supertracker/components/lookup/FoodScreen'
import { PastMeals } from '@web/supertracker/components/lookup/PastMeals'
import { SubScreen } from '@web/supertracker/components/lookup/SubScreen'
import { RecipeBrowser } from '@web/supertracker/components/recipes/RecipeBrowser'
import { RecipeDetail } from '@web/supertracker/components/recipes/RecipeDetail'
import type { useFoodLists } from '@web/supertracker/hooks/food/useFoodLists'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import type { useLookupAdd } from '../../hooks/useLookupAdd'
import { AddStatus } from './AddStatus'
import type { LookupScreen } from './lookupScreen'

// A food, a recipe or an option opened from the green panel, shown in the
// left column with a back button. Uses the app's Look up screens.

type Props = {
  screen: Exclude<LookupScreen, { kind: 'home' }>
  date: string
  dayName: string
  meal: Meal
  plan: Plan
  totals: DayTotals | null
  target: FoodTarget
  lists: ReturnType<typeof useFoodLists>
  adds: ReturnType<typeof useLookupAdd>
  onMeal: (meal: Meal) => void
  onScreen: (screen: LookupScreen) => void
  onOpen: (screen: LookupScreen) => void
  onAdded: () => void
}

export function LookupSub(props: Props) {
  const { screen, date, dayName, meal, plan, totals, target, lists, adds, onMeal, onScreen, onOpen, onAdded } = props
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const mealPills = <MealPills value={meal} onChange={(m) => m && onMeal(m)} />

  if (screen.kind === 'food') {
    const back = () => onScreen(screen.from === 'home' ? { kind: 'home' } : { kind: 'favorites' })
    return (
      <section className="stw-lu-sub st2">
        <FoodScreen
          key={screen.id}
          id={screen.id}
          date={date}
          dayName={dayName}
          meal={meal}
          onMeal={onMeal}
          target={target}
          onAdded={(message) => {
            adds.added(message)
            back()
          }}
          onBack={back}
        />
      </section>
    )
  }

  if (screen.kind === 'recipe') {
    return (
      <section className="stw-lu-sub st2">
        <div className="st2-addfood">
          <RecipeDetail
            key={screen.recipe.id}
            recipe={screen.recipe}
            date={date}
            dayName={dayName}
            target={target}
            onAdded={onAdded}
            onBack={() => onScreen({ kind: 'home' })}
          />
        </div>
      </section>
    )
  }

  const kind = screen.kind
  let body
  if (kind === 'recipes') {
    body = <RecipeBrowser date={date} dayName={dayName} plan={plan} totals={totals} target={target} onAdded={onAdded} />
  } else if (kind === 'past') {
    body = <PastMeals date={date} meal={meal} onMeal={onMeal} onCopied={adds.added} />
  } else if (kind === 'favorites') {
    body = (
      <>
        {mealPills}
        {lists.error !== null ? (
          <p className="st2-error">{lists.error}</p>
        ) : lists.favorites.length === 0 ? (
          <p className="st2-hint">{t.noFavorites}</p>
        ) : (
          <FoodCards
            items={lists.favorites}
            busyId={adds.busyId}
            onOpen={(id) => onOpen({ kind: 'food', id, from: 'favorites' })}
            onAdd={(hit) => void adds.quickAdd(hit)}
          />
        )}
      </>
    )
  } else if (kind === 'mine') {
    body = <MyFoodsPanel date={date} meal={meal} mealPicker={mealPills} target={target} onAdded={adds.added} />
  } else if (kind === 'combos') {
    body = <CombosPanel date={date} meal={meal} onMeal={onMeal} target={target} onAdded={adds.added} />
  } else {
    body = <FoodLookup date={date} dayName={dayName} target={target} onAdded={onAdded} />
  }

  return (
    <section className="stw-lu-sub st2">
      <SubScreen title={h.options[kind]} onBack={() => onScreen({ kind: 'home' })}>
        <AddStatus notice={adds.notice} error={adds.error} />
        {body}
      </SubScreen>
    </section>
  )
}