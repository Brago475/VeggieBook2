import { useStrings } from '../../../i18n/useStrings'
import { MEALS, type Meal } from '../../api/food/foodLogApi'
import { ST_TRACKER } from '../../strings/common/tracker'

// The four meal buttons used in every pop-up. Shares the meal with the Add
// food panel.

type Props = {
  meal: Meal
  onMeal: (meal: Meal) => void
}

export function PopMeals({ meal, onMeal }: Props) {
  const t = useStrings(ST_TRACKER)

  return (
    <div className="st2-pop-meals" role="group" aria-label={t.meal}>
      {MEALS.map((m) => (
        <button
          key={m}
          type="button"
          className={m === meal ? 'st2-pop-btn is-on' : 'st2-pop-btn'}
          aria-pressed={m === meal}
          onClick={() => onMeal(m)}
        >
          {t.meals[m]}
        </button>
      ))}
    </div>
  )
}