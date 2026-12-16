import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Plan } from '../../api/common/superTrackerApi'
import { NO_AMOUNTS, type Amounts } from '../../api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count, tenth } from '../../utils/format'
import { BottomSheet } from '../common/BottomSheet'

// The day's plate: fruits, whole grains, vegetables and protein on the
// plate, dairy as the cup, each against the plan's daily minimum. Tapping
// it opens a summary with a bar per group.

type Props = {
  plan: Plan
  totals: Amounts | null
  isToday: boolean
}

type PlateKey = 'fruits' | 'wholeGrains' | 'vegetables' | 'protein' | 'dairy'

type PlateRow = { key: PlateKey; have: number; goal: number; unit: string }

const CX = 140
const CY = 150
const Q = 98

export function TodayPlate({ plan, totals, isToday }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [open, setOpen] = useState(false)
  const a = totals ?? NO_AMOUNTS

  const rows: PlateRow[] = [
    { key: 'vegetables', have: a.vegetables, goal: plan.servings.vegetables.min, unit: h.cups },
    { key: 'fruits', have: a.fruits, goal: plan.servings.fruits.min, unit: h.cups },
    { key: 'wholeGrains', have: a.wholeGrains, goal: plan.servings.wholeGrains.min, unit: h.ozEq },
    { key: 'protein', have: a.proteinG, goal: plan.proteinGrams.min, unit: h.g },
    { key: 'dairy', have: a.dairy, goal: plan.servings.dairy.min, unit: h.cups },
  ]
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r])) as Record<PlateKey, PlateRow>

  const num = (r: PlateRow, v: number) => (r.key === 'protein' ? count(v) : tenth(v))
  const short = (r: PlateRow) => `${num(r, r.have)} ${t.of} ${num(r, r.goal)}`
  const full = (r: PlateRow) => `${short(r)} ${r.unit}`
  const met = rows.filter((r) => r.have >= r.goal).length
  const title = isToday ? h.plateToday : h.plateDay

  function quadrant(key: PlateKey, x: number, y: number, tx: number, ty: number) {
    return (
      <g key={key}>
        <rect className={`st2lu-q is-${key}`} x={x} y={y} width={Q} height={Q} clipPath="url(#st2lu-plate-clip)" />
        <text className="st2lu-qname" x={tx} y={ty} textAnchor="middle">
          {t[key]}
        </text>
        <text className="st2lu-qamt" x={tx} y={ty + 16} textAnchor="middle">
          {full(byKey[key])}
        </text>
      </g>
    )
  }

  return (
    <section className="st2lu-plate">
      <div className="st2lu-plate-head">
        <h2>{title}</h2>
        <span>
          {met} {t.of} {rows.length} {h.onTrack}
        </span>
      </div>

      <button type="button" className="st2lu-plate-btn" aria-label={h.plateOpen} onClick={() => setOpen(true)}>
        <svg viewBox="0 0 300 270" aria-hidden="true">
          <defs>
            <clipPath id="st2lu-plate-clip">
              <circle cx={CX} cy={CY} r="100" />
            </clipPath>
          </defs>
          <circle className="st2lu-rim" cx={CX} cy={CY} r="112" />
          <circle className="st2lu-inner" cx={CX} cy={CY} r="104" />
          {quadrant('fruits', CX - 100, CY - 100, CX - 46, CY - 40)}
          {quadrant('wholeGrains', CX + 2, CY - 100, CX + 46, CY - 40)}
          {quadrant('vegetables', CX - 100, CY + 2, CX - 46, CY + 36)}
          {quadrant('protein', CX + 2, CY + 2, CX + 46, CY + 36)}

          <circle className="st2lu-rim" cx="255" cy="52" r="40" />
          <circle className="st2lu-q is-dairy" cx="255" cy="52" r="31" />
          <text className="st2lu-qname" x="255" y="50" textAnchor="middle">
            {t.dairy}
          </text>
          <text className="st2lu-qamt" x="255" y="64" textAnchor="middle">
            {short(byKey.dairy)}
          </text>
        </svg>
      </button>

      {open && (
        <BottomSheet title={title} sub={h.plateSub} closeLabel={t.close} onClose={() => setOpen(false)}>
          <ul className="st2lu-groups">
            {rows.map((r) => {
              const pct = r.goal > 0 ? Math.min(100, Math.round((r.have / r.goal) * 100)) : 0
              const done = r.have >= r.goal
              return (
                <li key={r.key} className={`st2lu-group is-${r.key}${done ? ' is-met' : ''}`}>
                  <div className="st2lu-group-top">
                    <span className="st2lu-group-name">
                      <i aria-hidden="true" />
                      {t[r.key]}
                    </span>
                    <span className="st2lu-group-text">{done ? `${full(r)}, ${h.met}` : full(r)}</span>
                  </div>
                  <span className="st2lu-track" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                </li>
              )
            })}
          </ul>
        </BottomSheet>
      )}
    </section>
  )
}