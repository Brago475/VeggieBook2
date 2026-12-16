import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit } from '../../api/food/foodLogApi'
import { useFoodSearch } from '../../hooks/food/useFoodSearch'
import { ST_TRACKER } from '../../strings/common/tracker'
import { SEARCH_CHIPS } from '../../utils/foodCategories'
import { FoodCards } from './FoodCards'

// Search results under the top bar search: category chips in one scrolling
// row, then the matching foods as cards.

type Props = {
  query: string
  chip: string
  onChip: (chip: string) => void
  busyId: number | null
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
}

export function SearchResults({ query, chip, onChip, busyId, onOpen, onAdd }: Props) {
  const t = useStrings(ST_TRACKER)
  const found = useFoodSearch(query, chip === 'all' ? null : chip)

  return (
    <>
      <div className="st2lu-chips" role="group" aria-label={t.searchLabel}>
        {SEARCH_CHIPS.map((key) => (
          <button
            key={key}
            type="button"
            className={`st2-chip${chip === key ? ' is-on' : ''}`}
            aria-pressed={chip === key}
            onClick={() => onChip(key)}
          >
            {t.categories[key]}
          </button>
        ))}
      </div>

      {found.loading && found.results.length === 0 ? (
        <p className="st2-hint">{t.searching}</p>
      ) : found.error !== null ? (
        <p className="st2-error">{found.error}</p>
      ) : found.results.length === 0 ? (
        <p className="st2-hint">{t.noResults}</p>
      ) : (
        <FoodCards items={found.results} busyId={busyId} onOpen={onOpen} onAdd={onAdd} />
      )}
      <p className="st2-plan-source">{t.source}</p>
    </>
  )
}