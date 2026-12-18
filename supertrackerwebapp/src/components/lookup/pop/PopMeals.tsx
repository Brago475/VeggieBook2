import { useStrings } from '@web/i18n/useStrings'
import { MEALS, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'

// The four meal buttons used in every pop-up. Shares the meal with the Add
// food panel.

type Props = {
  meal: Meal
  onMeal: (meal: Meal) => void
}

export function PopMeals({ meal, onMeal }: Props) {
  const t = useStrings(ST_TRACKER)

  return (
    <div className="stw-pop-meals" role="group" aria-label={t.meal}>
      {MEALS.map((m) => (
        <button
          key={m}
          type="button"
          className={m === meal ? 'stw-pop-btn is-on' : 'stw-pop-btn'}
          aria-pressed={m === meal}
          onClick={() => onMeal(m)}
        >
          {t.meals[m]}
        </button>
      ))}
    </div>
  )
}