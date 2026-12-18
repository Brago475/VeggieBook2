import { useStrings } from '@web/i18n/useStrings'
import type { FoodHit } from '@web/supertracker/api/food/foodLogApi'
import { FoodToneIcon } from '@web/supertracker/components/lookup/FoodToneIcon'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { toneOf } from '@web/supertracker/utils/foodCategories'
import { count } from '@web/supertracker/utils/format'

// Foods in the green panel: a tile in the food group's plate color, name,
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
    <ul className="stw-lu-foods">
      {items.map((f) => {
        const tone = toneOf(f.category)
        return (
          <li key={f.id} className="stw-lu-food">
            <button type="button" className="stw-lu-food-open" onClick={() => onOpen(f.id)}>
              <span className={`stw-lu-tile is-${tone}`} aria-hidden="true">
                <FoodToneIcon tone={tone} />
              </span>
              <span className="stw-lu-food-text">
                <strong>{f.name}</strong>
                {f.portion && <span>1 {f.portion}</span>}
              </span>
              {f.kcal !== null && (
                <span className="stw-lu-food-cal">
                  {count(f.kcal)} <span>{t.cal}</span>
                </span>
              )}
            </button>
            <button
              type="button"
              className={busyId === f.id ? 'stw-lu-food-add is-busy' : 'stw-lu-food-add'}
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