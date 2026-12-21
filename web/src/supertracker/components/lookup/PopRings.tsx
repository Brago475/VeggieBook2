import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import type { Ring } from '../../utils/foodPop'
import { count, tenth } from '../../utils/format'

// The day after adding the food: a light shade for what is eaten so far, the
// ring's color for this food, and the total after adding in the middle. A
// limit that would be passed turns red.

function pct(value: number, goal: number): number {
  return goal > 0 ? Math.max(0, Math.min(100, (value / goal) * 100)) : 0
}

export function PopRings({ rings }: { rings: Ring[] }) {
  const L = useStrings(ST_LOOKUP)

  return (
    <div className="st2-pop-day">
      <div className="st2-pop-day-head">
        <span>{L.dayAfter}</span>
        <span className="st2-pop-legend">
          <span>
            <i className="is-now" />
            {L.soFar}
          </span>
          <span>
            <i className="is-add" />
            {L.thisFood}
          </span>
        </span>
      </div>
      <ul className="st2-pop-rings">
        {rings.map((r) => {
          const now = pct(r.now, r.goal)
          const add = Math.min(100 - now, pct(r.add, r.goal))
          const after = r.now + r.add
          const over = r.limit && r.goal > 0 && after > r.goal
          const fmt = (n: number) => (r.whole ? count(n) : tenth(n))
          return (
            <li
              key={r.key}
              className={over ? 'st2-pop-ring is-over' : 'st2-pop-ring'}
              style={{ '--now': now, '--add': add, '--tone': r.color } as CSSProperties}
            >
              <span className="st2-pop-dial" aria-hidden="true">
                <span className="st2-pop-dial-in">
                  <strong>{fmt(after)}</strong>
                  <span>{L.ofGoal(fmt(r.goal), r.unit)}</span>
                </span>
              </span>
              <span className="st2-pop-ring-name">{r.label}</span>
              <span className="st2-sr">{L.ringText(r.label, fmt(after), fmt(r.goal), r.unit)}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}