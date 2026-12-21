import type { Plan } from '../../api/common/superTrackerApi'
import type { Amounts, Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import type { Recipe } from '../../api/recipes/recipesApi'
import type { useFoodLists } from '../../hooks/food/useFoodLists'
import type { useLookupAdd } from '../../hooks/lookup/useLookupAdd'
import { CombosPop } from './CombosPop'
import { ComparePop } from './ComparePop'
import { FavoritesPop } from './FavoritesPop'
import { FoodPop } from './FoodPop'
import { MinePop } from './MinePop'
import { PastPop } from './PastPop'
import type { Pop } from './popScreen'
import { RecipesPop } from './RecipesPop'

// The open Look up pop-up: a food or one of the options. Used over the plate
// on the desktop page and in a bottom sheet on the phone layout. onPop
// switches to another pop-up or closes it (null).

type Props = {
  pop: Pop
  date: string
  dayName: string
  meal: Meal
  plan: Plan
  totals: Amounts
  target: FoodTarget
  lists: ReturnType<typeof useFoodLists>
  adds: ReturnType<typeof useLookupAdd>
  onMeal: (meal: Meal) => void
  onPop: (pop: Pop | null) => void
  onRecipe: (recipe: Recipe) => void
}

export function LookupPopView(props: Props) {
  const { pop, date, dayName, meal, plan, totals, target, lists, adds, onMeal, onPop, onRecipe } = props
  const close = () => onPop(null)
  const shared = { date, dayName, meal, target, onMeal, onClose: close }

  if (pop.kind === 'food') {
    const back = pop.back
    return (
      <FoodPop
        key={`food-${pop.id}`}
        {...shared}
        id={pop.id}
        plan={plan}
        totals={totals}
        onAdded={(message) => {
          adds.added(message)
          close()
        }}
        onBack={back ? () => onPop({ kind: back }) : undefined}
        onFavorite={() => void lists.reload()}
      />
    )
  }
  if (pop.kind === 'recipes') {
    return (
      <RecipesPop
        key="recipes"
        meal={meal}
        onMeal={onMeal}
        onAdd={adds.addRecipe}
        onOpen={(recipe) => {
          close()
          onRecipe(recipe)
        }}
        onClose={close}
      />
    )
  }
  if (pop.kind === 'favorites') {
    return (
      <FavoritesPop
        key="favorites"
        items={lists.favorites}
        error={lists.error}
        busyId={adds.busyId}
        meal={meal}
        onMeal={onMeal}
        onOpen={(id) => onPop({ kind: 'food', id, back: 'favorites' })}
        onAdd={(hit) => void adds.quickAdd(hit)}
        onClose={close}
      />
    )
  }
  if (pop.kind === 'past') return <PastPop key="past" {...shared} onAdded={adds.added} />
  if (pop.kind === 'combos') return <CombosPop key="combos" {...shared} onAdded={adds.added} />
  if (pop.kind === 'compare') return <ComparePop key="compare" {...shared} recent={lists.recent} onAdded={adds.added} />
  return <MinePop key="mine" {...shared} onAdded={adds.added} />
}