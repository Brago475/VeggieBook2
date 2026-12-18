import type { CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { FoodDetail, FoodPortion } from '@web/supertracker/api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { LOOKUP } from '../../../strings/lookup'
import { foodTone, toneColors } from '../../../utils/foodPop'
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

  if (!picked) {
    return (
      <button type="button" className={active ? 'stw-cmp-empty is-active' : 'stw-cmp-empty'} onClick={onPick}>
        <span>{label}</span>
        <strong>{LOOKUP.pickFood}</strong>
      </button>
    )
  }

  if (!food) {
    return (
      <div className="stw-cmp-slot">
        <span className="stw-lp-note">{error ?? t.loadingFood}</span>
      </div>
    )
  }

  const tone = foodTone(food.categories)
  const colors = toneColors(tone)

  return (
    <div
      className={active ? 'stw-cmp-slot is-active' : 'stw-cmp-slot'}
      style={{ '--tone': colors.fill, '--tint': colors.tint } as CSSProperties}
    >
      <div className="stw-cmp-slot-head">
        <span className="stw-cmp-kicker">
          {label}, {tone === 'other' ? h.food : h.tones[tone]}
        </span>
        <button type="button" className="stw-cmp-change" onClick={onPick}>
          {LOOKUP.change}
        </button>
      </div>
      <strong className="stw-cmp-name">{food.name}</strong>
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