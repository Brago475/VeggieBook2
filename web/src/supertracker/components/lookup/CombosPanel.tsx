import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Combo } from '../../api/food/combosApi'
import type { Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import { useCombos } from '../../hooks/food/useCombos'
import { ST_COMBOS } from '../../strings/food/combos'
import { ST_TRACKER } from '../../strings/common/tracker'
import { MealPills } from '../common/MealPills'
import { ComboList } from '../food/ComboList'

// Look up's Combos screen: saved combos added to the chosen meal.

type Props = {
  date: string
  meal: Meal
  onMeal: (meal: Meal) => void
  target: FoodTarget
  onAdded: (message: string) => void
}

export function CombosPanel({ date, meal, onMeal, target, onAdded }: Props) {
  const c = useStrings(ST_COMBOS)
  const t = useStrings(ST_TRACKER)
  const combos = useCombos()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function add(combo: Combo) {
    setBusy(true)
    setError(null)
    try {
      await target.addCombo(combo.id, date, meal)
      onAdded(`${c.comboAdded}: ${combo.name} (${t.meals[meal]})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  async function remove(combo: Combo) {
    setBusy(true)
    setError(null)
    try {
      await combos.remove(combo.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <MealPills value={meal} onChange={(m) => m && onMeal(m)} />
      {error !== null && (
        <p className="st2-error" role="alert">
          {error}
        </p>
      )}
      {combos.error !== null ? (
        <p className="st2-error">{combos.error}</p>
      ) : (
        <ComboList
          combos={combos.combos}
          busy={busy}
          onAdd={(combo) => void add(combo)}
          onRemove={(combo) => void remove(combo)}
        />
      )}
    </>
  )
}