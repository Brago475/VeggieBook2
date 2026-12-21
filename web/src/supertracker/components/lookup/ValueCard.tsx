import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { CARD_SPOTS, PLATE_SCALE, PLATE_TONES, formatAmount, type PlateGroup } from './plateShape'

// Card above a raised section: group name and amount. Turned against the
// plate's tilt, and against its slow turn (st2-plate-unspin), so it always
// faces the viewer.

type Props = {
  group: PlateGroup
  z: number
  rx: number
  rz: number
  shown: boolean
}

export function ValueCard({ group, z, rx, rz, shown }: Props) {
  const L = useStrings(ST_LOOKUP)
  const spot = CARD_SPOTS[group.key]
  const amount = L.amount(formatAmount(group.eaten), formatAmount(group.goal), group.unit)

  return (
    <div className="st2-plate-pin" style={{ left: spot.x * PLATE_SCALE, top: spot.y * PLATE_SCALE }} aria-hidden="true">
      <div className="st2-plate-unspin">
        <div
          className="st2-plate-card-wrap"
          style={{ transform: `translateZ(${z}px) rotateZ(${-rz}deg) rotateX(${-rx}deg)`, opacity: shown ? 1 : 0 }}
        >
          <div className="st2-plate-card" style={{ '--tone': PLATE_TONES[group.key].fill } as CSSProperties}>
            <strong>{group.name}</strong>
            <span>{amount}</span>
          </div>
        </div>
      </div>
    </div>
  )
}