import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit } from '../../api/food/foodLogApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { toneOf } from '../../utils/foodCategories'
import { count } from '../../utils/format'
import { FoodToneIcon } from './FoodToneIcon'

// Foods in the Add food panel: a tile in the food group's plate color, name,
// portion and calories. The row opens the food; + adds one portion to the
// chosen meal.

type Props = {
  items: FoodHit[]
  busyId: number | null
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
}

export function FoodRows({ items, busyId, onOpen, onAdd }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)

  return (
    <ul className="st2-lu-foods">
      {items.map((f) => {
        const tone = toneOf(f.category)
        const detail = [f.portion ? `1 ${f.portion}` : null, f.kcal !== null ? `${count(f.kcal)} ${t.cal}` : null]
          .filter(Boolean)
          .join(', ')
        return (
          <li key={f.id} className="st2-lu-food">
            <button type="button" className="st2-lu-food-open" onClick={() => onOpen(f.id)}>
              <span className={`st2-lu-tile is-${tone}`} aria-hidden="true">
                <FoodToneIcon tone={tone} />
              </span>
              <span className="st2-lu-food-text">
                <strong>{f.name}</strong>
                {detail !== '' && <span>{detail}</span>}
              </span>
            </button>
            <button
              type="button"
              className={busyId === f.id ? 'st2-lu-food-add is-busy' : 'st2-lu-food-add'}
              disabled={busyId !== null}
              aria-label={`${h.add} ${f.name}`}
              onClick={() => onAdd(f)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </li>
        )
      })}
    </ul>
  )
}