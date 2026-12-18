import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { createCustomFood, updateCustomFood, type CustomFood } from '@web/supertracker/api/food/customFoodsApi'
import type { Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { useCustomFoods } from '@web/supertracker/hooks/food/useCustomFoods'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_CUSTOM } from '@web/supertracker/strings/food/customFoods'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { count, tenth } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../../strings/lookup'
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

  const sub =
    mode.kind === 'create' ? LOOKUP.newFood : mode.kind === 'edit' ? LOOKUP.editingFood(mode.food.name) : LOOKUP.mineSub
  const create =
    mode.kind === 'list' ? (
      <button type="button" className="stw-lp-create" onClick={() => show({ kind: 'create' })}>
        {PLUS}
        {LOOKUP.createFood}
      </button>
    ) : undefined

  return (
    <PopShell option="mine" title={h.options.mine} sub={sub} extra={create} onClose={onClose}>
      {mode.kind === 'list' ? (
        <>
          <div className="stw-lp-tools">
            <div className="stw-lp-bar">
              <span className="stw-pop-label">{LOOKUP.addToLabel}</span>
              <PopMeals meal={meal} onMeal={onMeal} />
            </div>
          </div>
          <div className="stw-lp-body">
            {error !== null && <p className="stw-pop-error">{error}</p>}
            {mine.error !== null ? (
              <p className="stw-lp-note">{mine.error}</p>
            ) : mine.foods.length === 0 ? (
              <div className="stw-lp-empty">
                <p>{c.noFoods}</p>
                <button type="button" className="stw-lp-create" onClick={() => show({ kind: 'create' })}>
                  {PLUS}
                  {LOOKUP.createFirst}
                </button>
              </div>
            ) : (
              <ul className="stw-lp-mine">
                {mine.foods.map((food) => (
                  <li key={food.id} className="stw-lp-mine-row">
                    <span className="stw-lp-init" aria-hidden="true">
                      {initials(food.name)}
                    </span>
                    <span className="stw-lp-text">
                      <strong>{food.name}</strong>
                      <span>{LOOKUP.mineDetail(food.serving, count(food.kcal), tenth(food.proteinG))}</span>
                    </span>
                    <button type="button" className="stw-lp-edit" onClick={() => show({ kind: 'edit', food })}>
                      {c.edit}
                    </button>
                    <button
                      type="button"
                      className="stw-lp-plus"
                      disabled={busy !== null}
                      aria-label={LOOKUP.addNamed(food.name)}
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
        <div className="stw-lp-body">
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