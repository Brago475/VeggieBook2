import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { FoodHit } from '@web/supertracker/api/food/foodLogApi'
import { useFoodSearch } from '@web/supertracker/hooks/food/useFoodSearch'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { toneOf } from '@web/supertracker/utils/foodCategories'
import { count } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../../strings/lookup'
import { toneColors } from '../../../utils/foodPop'
import { portionAmount } from '../../../utils/portionText'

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
  const [query, setQuery] = useState('')
  const searching = query.trim().length >= MIN_QUERY
  const found = useFoodSearch(searching ? query : '', null)
  const items = searching ? found.results : recent.slice(0, RECENT_ROWS)

  return (
    <div className="stw-cmp-picker">
      <div className="stw-cmp-picker-head">
        <strong>{title}</strong>
        <button type="button" className="stw-cmp-change" onClick={onCancel}>
          {LOOKUP.cancel}
        </button>
      </div>
      <label className="stw-lp-search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.2-4.2" />
        </svg>
        <input
          type="search"
          autoComplete="off"
          autoFocus
          value={query}
          placeholder={LOOKUP.searchCompare}
          aria-label={LOOKUP.searchCompare}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <span className="stw-cmp-picker-label">{searching ? LOOKUP.results : t.recent}</span>
      {searching && found.loading && items.length === 0 ? (
        <p className="stw-lp-note">{t.searching}</p>
      ) : searching && found.error !== null ? (
        <p className="stw-lp-note">{found.error}</p>
      ) : items.length === 0 ? (
        <p className="stw-lp-note">{searching ? t.noResults : t.noRecent}</p>
      ) : (
        <ul className="stw-cmp-results">
          {items.map((f) => {
            const detail = [f.portion ? portionAmount(1, f.portion) : null, f.kcal !== null ? `${count(f.kcal)} ${t.cal}` : null]
              .filter(Boolean)
              .join(', ')
            return (
              <li key={f.id}>
                <button type="button" onClick={() => onPick(f.id)}>
                  <i style={{ background: toneColors(toneOf(f.category)).fill }} aria-hidden="true" />
                  <span className="stw-lp-text">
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