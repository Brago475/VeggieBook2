import { useStrings } from '@web/i18n/useStrings'
import { MEALS, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { useRecentFoods } from '../../hooks/useRecentFoods'
import { TODAY } from '../../strings/today'

// Add food: search opens Look up, a button per meal opens Add food for that
// meal, and recent foods open Look up.

type Props = {
  onSearch: () => void
  onMeal: (meal: Meal) => void
}

export function PanelAddFood({ onSearch, onMeal }: Props) {
  const t = useStrings(ST_TRACKER)
  const recent = useRecentFoods().slice(0, 3)

  return (
    <section className="stw-add">
      <p className="stw-head">
        <span>{TODAY.addFood}</span>
      </p>
      <button type="button" className="stw-search" onClick={onSearch}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <span>{TODAY.search}</span>
      </button>
      <div className="stw-meal-btns">
        {MEALS.map((meal) => (
          <button key={meal} type="button" className="stw-meal-btn" onClick={() => onMeal(meal)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>{t.meals[meal]}</span>
          </button>
        ))}
      </div>
      {recent.length > 0 && (
        <>
          <p className="stw-head">
            <span>{TODAY.recent}</span>
          </p>
          <div className="stw-recents">
            {recent.map((food) => (
              <button key={food.id} type="button" className="stw-recent" title={food.name} onClick={onSearch}>
                + {food.name.split(',')[0]}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}