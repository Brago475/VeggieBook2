import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { FoodDetail, FoodHit, FoodPortion, Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { useFood } from '@web/supertracker/hooks/food/useFood'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { scale } from '@web/supertracker/utils/meals'
import { LOOKUP } from '../../../strings/lookup'
import { compareRows, type CompareDef } from '../../../utils/compareRows'
import { portionAmount } from '../../../utils/portionText'
import { ComparePicker } from './ComparePicker'
import { CompareSlot } from './CompareSlot'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'
import '../../../styles/lookup/compare.css'

// Compare pop-up: two foods side by side for the portions picked, the
// better value in each row in green with a check, and an Add button for
// each food. Opens on the search for food A.

type Side = 'a' | 'b'
type Pair<T> = Record<Side, T>

type Props = {
  date: string
  dayName: string
  meal: Meal
  target: FoodTarget
  recent: FoodHit[]
  onMeal: (meal: Meal) => void
  onAdded: (message: string) => void
  onClose: () => void
}

function portionOf(food: FoodDetail | null, id: number | null): FoodPortion | null {
  if (!food) return null
  return food.portions.find((p) => p.id === id) ?? food.portions.find((p) => p.isDefault) ?? food.portions[0] ?? null
}

export function ComparePop({ date, dayName, meal, target, recent, onMeal, onAdded, onClose }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [ids, setIds] = useState<Pair<number | null>>({ a: null, b: null })
  const [portionIds, setPortionIds] = useState<Pair<number | null>>({ a: null, b: null })
  const [picking, setPicking] = useState<Side | null>('a')
  const [busy, setBusy] = useState<Side | null>(null)
  const [error, setError] = useState<string | null>(null)
  const foodA = useFood(ids.a)
  const foodB = useFood(ids.b)
  const foods: Pair<typeof foodA> = { a: foodA, b: foodB }
  const portions: Pair<FoodPortion | null> = {
    a: portionOf(foodA.food, portionIds.a),
    b: portionOf(foodB.food, portionIds.b),
  }
  const amountsOf = (s: Side) => {
    const food = foods[s].food
    const portion = portions[s]
    return food && portion ? scale(food.per100g, portion.grams) : null
  }
  const label: Pair<string> = { a: LOOKUP.foodA, b: LOOKUP.foodB }

  const defs: CompareDef[] = [
    { key: 'kcal', label: t.calories, unit: '', better: 'low', whole: true },
    { key: 'vegetables', label: t.vegetables, unit: h.cups, better: 'high', whole: false, group: true },
    { key: 'fruits', label: t.fruits, unit: h.cups, better: 'high', whole: false, group: true },
    { key: 'dairy', label: t.dairy, unit: h.cups, better: 'high', whole: false, group: true },
    { key: 'wholeGrains', label: t.wholeGrains, unit: h.ozEq, better: 'high', whole: false, group: true },
    { key: 'proteinG', label: t.protein, unit: 'g', better: 'high', whole: false },
    { key: 'fiberG', label: LOOKUP.cmpFiber, unit: 'g', better: 'high', whole: false },
    { key: 'carbsG', label: t.carbs, unit: 'g', better: null, whole: false },
    { key: 'fatG', label: t.fat, unit: 'g', better: null, whole: false },
    { key: 'satFatG', label: t.satFat, unit: 'g', better: 'low', whole: false },
    { key: 'sodiumMg', label: t.sodium, unit: 'mg', better: 'low', whole: true },
    { key: 'addedSugarG', label: t.addedSugars, unit: 'g', better: 'low', whole: false },
    { key: 'potassiumMg', label: LOOKUP.cmpPotassium, unit: 'mg', better: 'high', whole: true },
    { key: 'vitaminCMg', label: LOOKUP.cmpVitaminC, unit: 'mg', better: 'high', whole: false },
  ]
  const rows = compareRows(amountsOf('a'), amountsOf('b'), defs)
  const mealName = t.meals[meal].toLowerCase()

  function pick(side: Side, id: number) {
    setIds((cur) => ({ ...cur, [side]: id }))
    setPortionIds((cur) => ({ ...cur, [side]: null }))
    const other: Side = side === 'a' ? 'b' : 'a'
    setPicking(ids[other] === null ? other : null)
  }

  function swap() {
    setIds((cur) => ({ a: cur.b, b: cur.a }))
    setPortionIds((cur) => ({ a: cur.b, b: cur.a }))
  }

  async function add(side: Side) {
    const food = foods[side].food
    const portion = portions[side]
    if (!food || !portion) return
    setBusy(side)
    setError(null)
    try {
      await target.addFood(date, { foodId: food.id, portionId: portion.id, quantity: 1, meal })
      onAdded(`${t.added}: ${food.name}, ${portionAmount(1, portion.description)} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(null)
    }
  }

  const ready = foodA.food !== null && foodB.food !== null

  return (
    <PopShell option="compare" title={h.options.compare} sub={LOOKUP.compareSub} onClose={onClose}>
      <div className="stw-lp-tools">
        <div className="stw-lp-bar">
          <span className="stw-pop-label">{LOOKUP.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
        <div className="stw-cmp-slots">
          <CompareSlot
            label={label.a}
            picked={ids.a !== null}
            active={picking === 'a'}
            food={foodA.food}
            error={foodA.error}
            portion={portions.a}
            onPortion={(id) => setPortionIds((cur) => ({ ...cur, a: id }))}
            onPick={() => setPicking('a')}
          />
          <button
            type="button"
            className="stw-cmp-swap"
            aria-label={LOOKUP.swapFoods}
            disabled={ids.a === null && ids.b === null}
            onClick={swap}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 7h12l-3-3M17 17H5l3 3" />
            </svg>
          </button>
          <CompareSlot
            label={label.b}
            picked={ids.b !== null}
            active={picking === 'b'}
            food={foodB.food}
            error={foodB.error}
            portion={portions.b}
            onPortion={(id) => setPortionIds((cur) => ({ ...cur, b: id }))}
            onPick={() => setPicking('b')}
          />
        </div>
      </div>

      <div className="stw-lp-body">
        {error !== null && <p className="stw-pop-error">{error}</p>}
        {picking !== null ? (
          <ComparePicker
            key={picking}
            title={LOOKUP.pickFor(label[picking])}
            recent={recent}
            onPick={(id) => pick(picking, id)}
            onCancel={() => setPicking(null)}
          />
        ) : !ready ? (
          <p className="stw-lp-note">{LOOKUP.pickBoth}</p>
        ) : (
          <table className="stw-cmp-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="stw-sr">{LOOKUP.nutrient}</span>
                </th>
                <th scope="col">{label.a}</th>
                <th scope="col">{label.b}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}</th>
                  {(['a', 'b'] as const).map((s) => (
                    <td key={s} className={r.win === s ? 'is-win' : undefined}>
                      {r[s]}
                      {r.win === s && (
                        <svg viewBox="0 0 24 24" aria-label={LOOKUP.better}>
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="stw-cmp-foot">
        {(['a', 'b'] as const).map((s) => (
          <button
            key={s}
            type="button"
            className="stw-cmp-add"
            disabled={busy !== null || !foods[s].food || !portions[s]}
            onClick={() => void add(s)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {busy === s ? t.adding : LOOKUP.addSideTo(label[s], mealName)}
          </button>
        ))}
      </div>
    </PopShell>
  )
}