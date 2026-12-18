import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { FoodHit, Meal } from '@web/supertracker/api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { toneOf } from '@web/supertracker/utils/foodCategories'
import { count } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../../strings/lookup'
import { toneColors } from '../../../utils/foodPop'
import { portionAmount } from '../../../utils/portionText'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'

// Favorites pop-up: search and the starred foods with their group color.
// A row opens the food pop-up; Add adds one portion to the chosen meal.

type Props = {
  items: FoodHit[]
  error: string | null
  busyId: number | null
  meal: Meal
  onMeal: (meal: Meal) => void
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
  onClose: () => void
}

export function FavoritesPop({ items, error, busyId, meal, onMeal, onOpen, onAdd, onClose }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = q === '' ? items : items.filter((f) => f.name.toLowerCase().includes(q))

  return (
    <PopShell option="favorites" title={h.options.favorites} sub={LOOKUP.favoritesSub} onClose={onClose}>
      <div className="stw-lp-tools">
        <label className="stw-lp-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-4.2-4.2" />
          </svg>
          <input
            type="search"
            autoComplete="off"
            value={query}
            placeholder={LOOKUP.searchFavorites}
            aria-label={LOOKUP.searchFavorites}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="stw-lp-bar">
          <span className="stw-pop-label">{LOOKUP.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="stw-lp-body">
        {error !== null ? (
          <p className="stw-lp-note">{error}</p>
        ) : items.length === 0 ? (
          <p className="stw-lp-note">{t.noFavorites}</p>
        ) : shown.length === 0 ? (
          <p className="stw-lp-note">{LOOKUP.noMatch}</p>
        ) : (
          <ul className="stw-lp-list">
            {shown.map((f) => {
              const tone = toneOf(f.category)
              const group = tone === 'other' ? (f.category ? (t.categories[f.category] ?? h.food) : h.food) : h.tones[tone]
              const detail = [group, f.portion ? portionAmount(1, f.portion) : null, f.kcal !== null ? `${count(f.kcal)} ${t.cal}` : null]
                .filter(Boolean)
                .join(', ')
              return (
                <li key={f.id} className="stw-lp-row">
                  <button type="button" className="stw-lp-open" onClick={() => onOpen(f.id)}>
                    <span className="stw-lp-star" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="m12 4 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
                      </svg>
                    </span>
                    <i className="stw-lp-stripe" style={{ background: toneColors(tone).fill }} aria-hidden="true" />
                    <span className="stw-lp-text">
                      <strong>{f.name}</strong>
                      <span>{detail}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="stw-lp-add"
                    disabled={busyId !== null}
                    aria-label={LOOKUP.addNamed(f.name)}
                    onClick={() => onAdd(f)}
                  >
                    {busyId === f.id ? t.adding : t.add}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </PopShell>
  )
}