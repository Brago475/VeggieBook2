import { useStrings } from '../../../i18n/useStrings'
import type { FoodHit } from '../../api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { ST_TRACKER } from '../../strings/common/tracker'
import { toneOf } from '../../utils/foodCategories'
import { count } from '../../utils/format'
import { FoodToneIcon } from './FoodToneIcon'
import '../../styles/activity/dayTimeline.css'

// Foods as cards in the activity timeline's style: a group-colored tile,
// tags for the group, portion and calories, and Add. Tapping the card opens
// the food. Used for Recent, Favorites and search results.

type Props = {
  items: FoodHit[]
  busyId: number | null
  onOpen: (id: number) => void
  onAdd: (hit: FoodHit) => void
}

export function FoodCards({ items, busyId, onOpen, onAdd }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)

  return (
    <ul className="st2lu-cards">
      {items.map((f) => {
        const tone = toneOf(f.category)
        const label =
          tone === 'other' ? (f.category ? (t.categories[f.category] ?? h.food) : h.food) : h.tones[tone]
        return (
          <li key={f.id}>
            <div className="st2tl-card">
              <button type="button" className="st2tl-open" onClick={() => onOpen(f.id)}>
                <span className={`st2lu-tile is-${tone}`} aria-hidden="true">
                  <FoodToneIcon tone={tone} />
                </span>
                <span className="st2tl-text">
                  <strong>{f.name}</strong>
                  <span className="st2tl-tags">
                    <span className={`st2tl-chip st2lu-tag is-${tone}`}>{label}</span>
                    {f.portion && <span className="st2tl-chip">1 {f.portion}</span>}
                    {f.kcal !== null && (
                      <span className="st2tl-chip">
                        {count(f.kcal)} {t.cal}
                      </span>
                    )}
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="st2tl-btn is-start st2lu-add"
                disabled={busyId !== null}
                aria-label={`${h.add} ${f.name}`}
                onClick={() => onAdd(f)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {busyId === f.id ? t.adding : h.add}
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}