import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit } from '../../api/food/foodLogApi'
import { useFoodSearch } from '../../hooks/food/useFoodSearch'
import { ST_TRACKER } from '../../strings/common/tracker'
import { FoodRows } from './FoodRows'

// Search results in the Add food panel.

type Props = {
  query: string
  busyId: number | null
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
}

export function SearchList({ query, busyId, onOpen, onAdd }: Props) {
  const t = useStrings(ST_TRACKER)
  const found = useFoodSearch(query, null)

  if (found.loading && found.results.length === 0) return <p className="st2-lu-note">{t.searching}</p>
  if (found.error !== null) return <p className="st2-lu-note">{found.error}</p>
  if (found.results.length === 0) return <p className="st2-lu-note">{t.noResults}</p>
  return <FoodRows items={found.results} busyId={busyId} onOpen={onOpen} onAdd={onAdd} />
}