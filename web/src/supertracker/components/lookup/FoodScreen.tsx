import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import { useFood } from '../../hooks/food/useFood'
import { usePortion } from '../../hooks/food/usePortion'
import { ST_LOOKUP } from '../../strings/food/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { ST_TRACKER } from '../../strings/common/tracker'
import { tenth } from '../../utils/format'
import { scale } from '../../utils/meals'
import { MealPills } from '../common/MealPills'
import { NutritionTable } from '../food/NutritionTable'
import { PortionFields } from '../food/PortionFields'
import { SubScreen } from './SubScreen'

// One food from Look up: amount, portion, meal, Add, favorite star and its
// nutrition for the chosen amount.

type Props = {
  id: number
  date: string
  dayName: string
  meal: Meal
  onMeal: (meal: Meal) => void
  target: FoodTarget
  onAdded: (message: string) => void
  onBack: () => void
}

export function FoodScreen({ id, date, dayName, meal, onMeal, target, onAdded, onBack }: Props) {
  const t = useStrings(ST_TRACKER)
  const l = useStrings(ST_LOOKUP)
  const h = useStrings(ST_LOOKUP_HOME)
  const { food, error: loadError, toggleFavorite } = useFood(id)
  const p = usePortion(food)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const amounts = food && p.grams !== null ? scale(food.per100g, p.grams) : null
  const columnTitle = p.portion && p.amount !== null && p.valid ? `${tenth(p.amount)} ${p.portion.description}` : ''

  async function add() {
    if (!food || !p.portion || !p.valid || p.amount === null) {
      setError(t.errAmount)
      return
    }
    setBusy(true)
    setError(null)
    try {
      await target.addFood(date, { foodId: food.id, portionId: p.portion.id, quantity: p.amount, meal })
      onAdded(`${t.added}: ${food.name}, ${tenth(p.amount)} ${p.portion.description} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setBusy(false)
    }
  }

  return (
    <SubScreen title={h.foodTitle} onBack={onBack}>
      {!food ? (
        <p className="st2-hint">{loadError ?? t.loadingFood}</p>
      ) : (
        <div className="st2-setup">
          <div className="st2-food-top">
            <h2 className="st2-food-name">{food.name}</h2>
            <button
              type="button"
              className={`st2-star${food.isFavorite ? ' is-on' : ''}`}
              aria-pressed={food.isFavorite}
              onClick={() => void toggleFavorite()}
            >
              {food.isFavorite ? t.favoriteOn : t.favoriteOff}
            </button>
          </div>

          <PortionFields id="st2lu-food" food={food} state={p} />
          {!p.valid && <p className="st2-error">{t.errAmount}</p>}
          <MealPills value={meal} onChange={(m) => m && onMeal(m)} />

          {error !== null && (
            <p className="st2-error" role="alert">
              {error}
            </p>
          )}

          <div className="st2-form-actions">
            <button type="button" className="st2-start" disabled={busy || !p.valid} onClick={() => void add()}>
              {busy ? t.adding : `${t.addTo} ${t.meals[meal].toLowerCase()}`}
            </button>
          </div>

          <h3 className="st2-plan-h2">{l.nutrition}</h3>
          <NutritionTable columns={[{ title: columnTitle, amounts }]} />
        </div>
      )}
    </SubScreen>
  )
}