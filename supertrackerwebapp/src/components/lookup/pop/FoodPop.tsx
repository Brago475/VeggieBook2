import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import { NO_AMOUNTS, type Amounts, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { useFood } from '@web/supertracker/hooks/food/useFood'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { count } from '@web/supertracker/utils/format'
import { scale } from '@web/supertracker/utils/meals'
import { usePopEscape } from '../../../hooks/usePopEscape'
import { LOOKUP } from '../../../strings/lookup'
import { foodTone, popRings, toneColors } from '../../../utils/foodPop'
import { portionAmount } from '../../../utils/portionText'
import { PopMeals } from './PopMeals'
import { PopRings } from './PopRings'
import { PortionPicker } from './PortionPicker'
import '../../../styles/lookup/foodPop.css'
import '../../../styles/lookup/listPop.css'

// Food pop-up over the plate: header in the food group's tint with the
// calories, portion drop down, amount buttons, meal buttons, the day after
// adding as rings, and a footer strip with Add. Opened from a list, it has
// a back arrow (onBack). Esc or X closes it.

const QUICK = [0.5, 1, 1.5, 2]

type Props = {
  id: number
  date: string
  dayName: string
  meal: Meal
  plan: Plan
  totals: Amounts
  target: FoodTarget
  onMeal: (meal: Meal) => void
  onAdded: (message: string) => void
  onClose: () => void
  onBack?: () => void
  onFavorite: () => void
}

export function FoodPop(props: Props) {
  const { id, date, dayName, meal, plan, totals, target, onMeal, onAdded, onClose, onBack, onFavorite } = props
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const { food, error: loadError, toggleFavorite } = useFood(id)
  const [portionId, setPortionId] = useState<number | null>(null)
  const [amount, setAmount] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const card = useRef<HTMLDivElement>(null)
  usePopEscape(onClose)

  useEffect(() => {
    card.current?.focus()
  }, [])

  const portion = food
    ? (food.portions.find((p) => p.id === portionId) ?? food.portions.find((p) => p.isDefault) ?? food.portions[0] ?? null)
    : null
  const adds = food && portion ? scale(food.per100g, portion.grams * amount) : NO_AMOUNTS
  const tone = food ? foodTone(food.categories) : 'other'
  const colors = toneColors(tone)
  const groupName = tone === 'other' ? h.food : h.tones[tone]
  const mealName = t.meals[meal].toLowerCase()
  const rings = popRings(plan, totals, adds, tone, {
    cal: LOOKUP.macroCal,
    protein: LOOKUP.macroProtein,
    carbs: LOOKUP.macroCarbs,
    satFat: LOOKUP.macroSatFat,
    groups: {
      vegetables: { name: t.vegetables, unit: h.cups },
      fruits: { name: t.fruits, unit: h.cups },
      dairy: { name: t.dairy, unit: h.cups },
      grains: { name: t.wholeGrains, unit: h.ozEq },
    },
  })

  async function add() {
    if (!food || !portion) return
    setBusy(true)
    setError(null)
    try {
      await target.addFood(date, { foodId: food.id, portionId: portion.id, quantity: amount, meal })
      onAdded(`${t.added}: ${food.name}, ${portionAmount(amount, portion.description)} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setBusy(false)
    }
  }

  async function star() {
    try {
      await toggleFavorite()
      onFavorite()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }

  return (
    <div
      ref={card}
      className="stw-pop"
      role="dialog"
      aria-label={food?.name ?? h.foodTitle}
      tabIndex={-1}
      style={{ '--tone': colors.fill, '--tint': colors.tint } as CSSProperties}
    >
      <header className="stw-pop-head">
        {onBack && (
          <button type="button" className="stw-pop-icon" aria-label={LOOKUP.back} onClick={onBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <div className="stw-pop-title">
          <span className="stw-pop-kicker">{groupName}</span>
          <h3>{food?.name ?? t.loadingFood}</h3>
        </div>
        {food && portion && (
          <div className="stw-pop-cal">
            <strong>{count(adds.kcal)}</strong>
            <span>{t.cal}</span>
          </div>
        )}
        {food && (
          <button
            type="button"
            className={food.isFavorite ? 'stw-pop-icon is-star' : 'stw-pop-icon'}
            aria-pressed={food.isFavorite}
            aria-label={food.isFavorite ? LOOKUP.favoriteRemove : LOOKUP.favoriteAdd}
            onClick={() => void star()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 4 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
            </svg>
          </button>
        )}
        <button type="button" className="stw-pop-icon" aria-label={LOOKUP.close} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      {!food ? (
        <p className="stw-pop-note">{loadError ?? t.loadingFood}</p>
      ) : !portion ? (
        <p className="stw-pop-note">{h.noPortion}</p>
      ) : (
        <>
          <div className="stw-pop-body">
            <div className="stw-pop-field">
              <span className="stw-pop-label">{t.portion}</span>
              <PortionPicker
                portions={food.portions}
                value={portion}
                kcalPer100g={food.per100g.kcal}
                calWord={t.cal}
                label={t.portion}
                onChange={setPortionId}
              />
            </div>

            <div className="stw-pop-field">
              <span className="stw-pop-label">{t.amount}</span>
              <div className="stw-pop-quick" role="group" aria-label={t.amount}>
                {QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={q === amount ? 'stw-pop-btn is-on' : 'stw-pop-btn'}
                    aria-pressed={q === amount}
                    onClick={() => setAmount(q)}
                  >
                    {portionAmount(q, portion.description)}
                  </button>
                ))}
              </div>
            </div>

            <PopMeals meal={meal} onMeal={onMeal} />

            <PopRings rings={rings} />

            {error !== null && (
              <p className="stw-pop-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <footer className="stw-pop-foot">
            <span className="stw-pop-foot-text">
              <span>{LOOKUP.addingTo(mealName)}</span>
              <strong>
                {portionAmount(amount, portion.description)}, {count(adds.kcal)} {t.cal}
              </strong>
            </span>
            <button type="button" className="stw-pop-add" disabled={busy} onClick={() => void add()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {busy ? t.adding : t.add}
            </button>
          </footer>
        </>
      )}
    </div>
  )
}