import { useStrings } from '@web/i18n/useStrings'
import type { FoodHit } from '@web/supertracker/api/food/foodLogApi'
import { useFoodSearch } from '@web/supertracker/hooks/food/useFoodSearch'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { FoodRows } from './FoodRows'

// Search results in the green panel.

type Props = {
  query: string
  busyId: number | null
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
}

export function SearchList({ query, busyId, onOpen, onAdd }: Props) {
  const t = useStrings(ST_TRACKER)
  const found = useFoodSearch(query, null)

  if (found.loading && found.results.length === 0) return <p className="stw-lu-note">{t.searching}</p>
  if (found.error !== null) return <p className="stw-lu-note">{found.error}</p>
  if (found.results.length === 0) return <p className="stw-lu-note">{t.noResults}</p>
  return <FoodRows items={found.results} busyId={busyId} onOpen={onOpen} onAdd={onAdd} />
}