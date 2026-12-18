import type { CSSProperties } from 'react'
import { count, tenth } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../../strings/lookup'
import type { Ring } from '../../../utils/foodPop'

// The day after adding the food: gray for what is eaten so far, the ring's
// color for this food, and the total after adding in the middle. A limit
// that would be passed turns red.

function pct(value: number, goal: number): number {
  return goal > 0 ? Math.max(0, Math.min(100, (value / goal) * 100)) : 0
}

export function PopRings({ rings }: { rings: Ring[] }) {
  return (
    <div className="stw-pop-day">
      <div className="stw-pop-day-head">
        <span>{LOOKUP.dayAfter}</span>
        <span className="stw-pop-legend">
          <span>
            <i className="is-now" />
            {LOOKUP.soFar}
          </span>
          <span>
            <i className="is-add" />
            {LOOKUP.thisFood}
          </span>
        </span>
      </div>
      <ul className="stw-pop-rings">
        {rings.map((r) => {
          const now = pct(r.now, r.goal)
          const add = Math.min(100 - now, pct(r.add, r.goal))
          const after = r.now + r.add
          const over = r.limit && r.goal > 0 && after > r.goal
          const fmt = (n: number) => (r.whole ? count(n) : tenth(n))
          return (
            <li
              key={r.key}
              className={over ? 'stw-pop-ring is-over' : 'stw-pop-ring'}
              style={{ '--now': now, '--add': add, '--tone': r.color } as CSSProperties}
            >
              <span className="stw-pop-dial" aria-hidden="true">
                <span className="stw-pop-dial-in">
                  <strong>{fmt(after)}</strong>
                  <span>{LOOKUP.ofGoal(fmt(r.goal), r.unit)}</span>
                </span>
              </span>
              <span className="stw-pop-ring-name">{r.label}</span>
              <span className="stw-sr">{LOOKUP.ringText(r.label, fmt(after), fmt(r.goal), r.unit)}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}