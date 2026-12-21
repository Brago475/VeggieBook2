import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit, Meal } from '../../api/food/foodLogApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { toneOf } from '../../utils/foodCategories'
import { toneColors } from '../../utils/foodPop'
import { count } from '../../utils/format'
import { portionAmount } from '../../utils/portionText'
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
  const L = useStrings(ST_LOOKUP)
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = q === '' ? items : items.filter((f) => f.name.toLowerCase().includes(q))

  return (
    <PopShell option="favorites" title={h.options.favorites} sub={L.favoritesSub} onClose={onClose}>
      <div className="st2-lp-tools">
        <label className="st2-lp-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-4.2-4.2" />
          </svg>
          <input
            type="search"
            autoComplete="off"
            value={query}
            placeholder={L.searchFavorites}
            aria-label={L.searchFavorites}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="st2-lp-bar">
          <span className="st2-pop-label">{L.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="st2-lp-body">
        {error !== null ? (
          <p className="st2-lp-note">{error}</p>
        ) : items.length === 0 ? (
          <p className="st2-lp-note">{t.noFavorites}</p>
        ) : shown.length === 0 ? (
          <p className="st2-lp-note">{L.noMatch}</p>
        ) : (
          <ul className="st2-lp-list">
            {shown.map((f) => {
              const tone = toneOf(f.category)
              const group = tone === 'other' ? (f.category ? (t.categories[f.category] ?? h.food) : h.food) : h.tones[tone]
              const detail = [group, f.portion ? portionAmount(1, f.portion) : null, f.kcal !== null ? `${count(f.kcal)} ${t.cal}` : null]
                .filter(Boolean)
                .join(', ')
              return (
                <li key={f.id} className="st2-lp-row">
                  <button type="button" className="st2-lp-open" onClick={() => onOpen(f.id)}>
                    <span className="st2-lp-star" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="m12 4 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
                      </svg>
                    </span>
                    <i className="st2-lp-stripe" style={{ background: toneColors(tone).fill }} aria-hidden="true" />
                    <span className="st2-lp-text">
                      <strong>{f.name}</strong>
                      <span>{detail}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="st2-lp-add"
                    disabled={busyId !== null}
                    aria-label={L.addNamed(f.name)}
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