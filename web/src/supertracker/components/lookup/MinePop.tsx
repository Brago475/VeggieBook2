import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { createCustomFood, updateCustomFood, type CustomFood } from '../../api/food/customFoodsApi'
import type { Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import { useCustomFoods } from '../../hooks/food/useCustomFoods'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_CUSTOM } from '../../strings/food/customFoods'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { count, tenth } from '../../utils/format'
import { MineForm } from './MineForm'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'

// My foods pop-up: the account's own foods with Edit and + (one serving to
// the chosen meal). Create and Edit open MineForm in the card.

type Mode = { kind: 'list' } | { kind: 'create' } | { kind: 'edit'; food: CustomFood }

type Props = {
  date: string
  dayName: string
  meal: Meal
  target: FoodTarget
  onMeal: (meal: Meal) => void
  onAdded: (message: string) => void
  onClose: () => void
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

const PLUS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export function MinePop({ date, dayName, meal, target, onMeal, onAdded, onClose }: Props) {
  const c = useStrings(ST_CUSTOM)
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)
  const mine = useCustomFoods()
  const [mode, setMode] = useState<Mode>({ kind: 'list' })
  const [busy, setBusy] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  function show(next: Mode) {
    setError(null)
    setMode(next)
  }

  async function add(food: CustomFood) {
    setBusy(food.id)
    setError(null)
    try {
      await target.addCustom(date, food.id, 1, meal)
      onAdded(`${t.added}: ${food.name}, 1 ${food.serving} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(null)
    }
  }

  const sub = mode.kind === 'create' ? L.newFood : mode.kind === 'edit' ? L.editingFood(mode.food.name) : L.mineSub
  const create =
    mode.kind === 'list' ? (
      <button type="button" className="st2-lp-create" onClick={() => show({ kind: 'create' })}>
        {PLUS}
        {L.createFood}
      </button>
    ) : undefined

  return (
    <PopShell option="mine" title={h.options.mine} sub={sub} extra={create} onClose={onClose}>
      {mode.kind === 'list' ? (
        <>
          <div className="st2-lp-tools">
            <div className="st2-lp-bar">
              <span className="st2-pop-label">{L.addToLabel}</span>
              <PopMeals meal={meal} onMeal={onMeal} />
            </div>
          </div>
          <div className="st2-lp-body">
            {error !== null && <p className="st2-pop-error">{error}</p>}
            {mine.error !== null ? (
              <p className="st2-lp-note">{mine.error}</p>
            ) : mine.foods.length === 0 ? (
              <div className="st2-lp-empty">
                <p>{c.noFoods}</p>
                <button type="button" className="st2-lp-create" onClick={() => show({ kind: 'create' })}>
                  {PLUS}
                  {L.createFirst}
                </button>
              </div>
            ) : (
              <ul className="st2-lp-mine">
                {mine.foods.map((food) => (
                  <li key={food.id} className="st2-lp-mine-row">
                    <span className="st2-lp-init" aria-hidden="true">
                      {initials(food.name)}
                    </span>
                    <span className="st2-lp-text">
                      <strong>{food.name}</strong>
                      <span>{L.mineDetail(food.serving, count(food.kcal), tenth(food.proteinG))}</span>
                    </span>
                    <button type="button" className="st2-lp-edit" onClick={() => show({ kind: 'edit', food })}>
                      {c.edit}
                    </button>
                    <button
                      type="button"
                      className="st2-lp-plus"
                      disabled={busy !== null}
                      aria-label={L.addNamed(food.name)}
                      onClick={() => void add(food)}
                    >
                      {PLUS}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <div className="st2-lp-body">
          <MineForm
            key={mode.kind === 'edit' ? mode.food.id : 'new'}
            initial={mode.kind === 'edit' ? mode.food : null}
            onCancel={() => show({ kind: 'list' })}
            onSave={async (input) => {
              if (mode.kind === 'edit') await updateCustomFood(mode.food.id, input)
              else await createCustomFood(input)
              await mine.reload()
              show({ kind: 'list' })
            }}
            onRemove={
              mode.kind === 'edit'
                ? async () => {
                    await mine.remove(mode.food.id)
                    show({ kind: 'list' })
                  }
                : undefined
            }
          />
        </div>
      )}
    </PopShell>
  )
}