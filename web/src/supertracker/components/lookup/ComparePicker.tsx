import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit } from '../../api/food/foodLogApi'
import { useFoodSearch } from '../../hooks/food/useFoodSearch'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { toneOf } from '../../utils/foodCategories'
import { toneColors } from '../../utils/foodPop'
import { count } from '../../utils/format'
import { portionAmount } from '../../utils/portionText'

// Food search inside Compare: Recent foods until two letters are typed, then
// the search results. A row picks the food.

const MIN_QUERY = 2
const RECENT_ROWS = 8

type Props = {
  title: string
  recent: FoodHit[]
  onPick: (id: number) => void
  onCancel: () => void
}

export function ComparePicker({ title, recent, onPick, onCancel }: Props) {
  const t = useStrings(ST_TRACKER)
  const L = useStrings(ST_LOOKUP)
  const [query, setQuery] = useState('')
  const searching = query.trim().length >= MIN_QUERY
  const found = useFoodSearch(searching ? query : '', null)
  const items = searching ? found.results : recent.slice(0, RECENT_ROWS)

  return (
    <div className="st2-cmp-picker">
      <div className="st2-cmp-picker-head">
        <strong>{title}</strong>
        <button type="button" className="st2-cmp-change" onClick={onCancel}>
          {L.cancel}
        </button>
      </div>
      <label className="st2-lp-search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.2-4.2" />
        </svg>
        <input
          type="search"
          autoComplete="off"
          autoFocus
          value={query}
          placeholder={L.searchCompare}
          aria-label={L.searchCompare}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <span className="st2-cmp-picker-label">{searching ? L.results : t.recent}</span>
      {searching && found.loading && items.length === 0 ? (
        <p className="st2-lp-note">{t.searching}</p>
      ) : searching && found.error !== null ? (
        <p className="st2-lp-note">{found.error}</p>
      ) : items.length === 0 ? (
        <p className="st2-lp-note">{searching ? t.noResults : t.noRecent}</p>
      ) : (
        <ul className="st2-cmp-results">
          {items.map((f) => {
            const detail = [f.portion ? portionAmount(1, f.portion) : null, f.kcal !== null ? `${count(f.kcal)} ${t.cal}` : null]
              .filter(Boolean)
              .join(', ')
            return (
              <li key={f.id}>
                <button type="button" onClick={() => onPick(f.id)}>
                  <i style={{ background: toneColors(toneOf(f.category)).fill }} aria-hidden="true" />
                  <span className="st2-lp-text">
                    <strong>{f.name}</strong>
                    {detail !== '' && <span>{detail}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}