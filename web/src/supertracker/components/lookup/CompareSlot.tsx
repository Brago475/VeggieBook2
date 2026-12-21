import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { FoodDetail, FoodPortion } from '../../api/food/foodLogApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { foodTone, toneColors } from '../../utils/foodPop'
import { PortionPicker } from './PortionPicker'

// One side of Compare: an empty slot to pick a food, or the food with its
// group, name, portion drop down and Change.

type Props = {
  label: string
  picked: boolean
  active: boolean
  food: FoodDetail | null
  error: string | null
  portion: FoodPortion | null
  onPortion: (id: number) => void
  onPick: () => void
}

export function CompareSlot({ label, picked, active, food, error, portion, onPortion, onPick }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)

  if (!picked) {
    return (
      <button type="button" className={active ? 'st2-cmp-empty is-active' : 'st2-cmp-empty'} onClick={onPick}>
        <span>{label}</span>
        <strong>{L.pickFood}</strong>
      </button>
    )
  }

  if (!food) {
    return (
      <div className="st2-cmp-slot">
        <span className="st2-lp-note">{error ?? t.loadingFood}</span>
      </div>
    )
  }

  const tone = foodTone(food.categories)
  const colors = toneColors(tone)

  return (
    <div
      className={active ? 'st2-cmp-slot is-active' : 'st2-cmp-slot'}
      style={{ '--tone': colors.fill, '--tint': colors.tint } as CSSProperties}
    >
      <div className="st2-cmp-slot-head">
        <span className="st2-cmp-kicker">
          {label}, {tone === 'other' ? h.food : h.tones[tone]}
        </span>
        <button type="button" className="st2-cmp-change" onClick={onPick}>
          {L.change}
        </button>
      </div>
      <strong className="st2-cmp-name">{food.name}</strong>
      {portion && (
        <PortionPicker
          portions={food.portions}
          value={portion}
          kcalPer100g={food.per100g.kcal}
          calWord={t.cal}
          label={t.portion}
          onChange={onPortion}
        />
      )}
    </div>
  )
}