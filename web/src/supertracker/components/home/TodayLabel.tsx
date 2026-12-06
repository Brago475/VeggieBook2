import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStrings } from '../../../i18n/useStrings'
import type { Amounts } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { ST_LABEL } from '../../strings/home/label'
import { ST_TRACKER } from '../../strings/common/tracker'
import { longDate } from '../../utils/dates'
import { count, servings, tenth } from '../../utils/format'
import { GROUP_KEYS } from '../../utils/groups'
import { stage } from '../../utils/stages'
import '../../../styles/dialog.css'
import '../../../styles/nutrition.css'
import '../../styles/home/label.css'

// The day's food label in the VeggieBook nutrition pop-up style. A button
// switches between what was eaten so far and what is left.

type Kind = 'range' | 'limit' | 'goal' | 'none'

type Row = {
  key: string
  label: string
  have: number
  goal: number
  min: number
  max: number
  kind: Kind
  unit: string
  sub?: boolean
  decimal?: boolean
}

type Props = {
  date: string
  plan: Plan
  totals: Amounts
  foods: number
  meals: number
  onClose: () => void
}

const quarter = (v: number) => Math.round(v * 4) / 4

export function TodayLabel({ date, plan, totals, foods, meals, onClose }: Props) {
  const s = useStrings(ST_LABEL)
  const t = useStrings(ST_TRACKER)
  const [left, setLeft] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const goal = plan.calories
  const kcalLeft = goal - totals.kcal
  const L = plan.limits
  const F = plan.fatGrams
  const C = plan.carbsGrams
  const P = plan.proteinGrams

  const rows: Row[] = [
    { key: 'fat', label: s.totalFat, have: totals.fatG, goal: F.max, min: F.min, max: F.max, kind: 'range', unit: s.g },
    { key: 'sat', label: s.satFat, have: totals.satFatG, goal: L.saturatedFatG, min: L.saturatedFatG, max: L.saturatedFatG, kind: 'limit', unit: s.g, sub: true, decimal: true },
    { key: 'sodium', label: s.sodium, have: totals.sodiumMg, goal: L.sodiumMg, min: L.sodiumMg, max: L.sodiumMg, kind: 'limit', unit: s.mg },
    { key: 'potassium', label: s.potassium, have: totals.potassiumMg, goal: plan.potassiumMg, min: plan.potassiumMg, max: Infinity, kind: 'goal', unit: s.mg },
    { key: 'carbs', label: s.carbs, have: totals.carbsG, goal: C.max, min: C.min, max: C.max, kind: 'range', unit: s.g },
    { key: 'fiber', label: s.fiber, have: totals.fiberG, goal: plan.fiberG, min: plan.fiberG, max: Infinity, kind: 'goal', unit: s.g, sub: true, decimal: true },
    { key: 'sugars', label: s.sugars, have: totals.sugarsG, goal: 0, min: 0, max: Infinity, kind: 'none', unit: s.g, sub: true, decimal: true },
    { key: 'protein', label: s.protein, have: totals.proteinG, goal: P.min, min: P.min, max: P.max, kind: 'range', unit: s.g },
  ]

  function amount(r: Row): string {
    const f = r.decimal ? tenth : count
    if (!left || r.kind === 'none') return `${f(r.have)} ${r.unit}`
    if (r.kind === 'goal') return r.have >= r.goal ? s.met : `${f(r.goal - r.have)} ${r.unit}`
    if (r.have > r.max) return `${f(r.have - r.max)} ${r.unit} ${s.over}`
    if (r.kind === 'limit') return `${f(r.max - r.have)} ${r.unit}`
    return `${f(Math.max(0, r.min - r.have))} ${s.to} ${f(r.max - r.have)} ${r.unit}`
  }

  function pill(r: Row): string {
    const pct = r.goal > 0 ? Math.round((r.have / r.goal) * 100) : 0
    if (!left) return `${pct}%`
    if (pct > 100 && r.kind !== 'goal') return `${pct - 100}% ${s.over}`
    return `${Math.max(0, 100 - pct)}% ${s.left}`
  }

  const shown = left ? rows.filter((r) => r.kind !== 'none') : rows

  function groupText(have: number, target: number): string {
    if (!left) return `${servings(quarter(have))} ${s.of} ${servings(target)}`
    return have >= target ? s.met : `${servings(quarter(target - have))} ${s.more}`
  }

  return createPortal(
    <div className="dialog-overlay nu-overlay st2h-label-overlay" onClick={onClose}>
      <div
        className="dialog nu-sheet st2h-label"
        role="dialog"
        aria-modal="true"
        aria-labelledby="st2h-label-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="nu-head">
          <span className="st2h-label-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-5 6-5 0 3-2 5-6 5z" />
            </svg>
          </span>
          <div className="nu-head-text">
            <h2 className="nu-title" id="st2h-label-title">
              {s.title}
            </h2>
            <span className="nu-sub">{s.facts}</span>
          </div>
          <button ref={closeRef} type="button" className="nu-close" aria-label={s.close} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="nu-body">
          <p className="nu-source">
            {s.source}:{' '}
            <strong>
              {s.planSource}, {count(goal)} {s.calories}
            </strong>
          </p>

          <div className="st2h-label-top">
            <div>
              <span className="st2h-label-kicker">
                {left ? s.whatLeft : s.soFar} ({longDate(date, t.locale)})
              </span>
              <span className="st2h-label-what">
                {left
                  ? `${s.goal} ${count(goal)} ${s.calories}`
                  : `${foods} ${foods === 1 ? s.food : s.foods} ${s.in} ${meals} ${meals === 1 ? s.meal : s.meals}`}
              </span>
              <button type="button" className="st2h-flip" aria-pressed={left} onClick={() => setLeft((v) => !v)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 7h11l-3-3M17 17H6l3 3" />
                </svg>
                {left ? s.showSoFar : s.showLeft}
              </button>
            </div>
            <div className={`st2h-label-big${left && kcalLeft < 0 ? ' is-over' : ''}`}>
              <strong>{count(left ? Math.abs(kcalLeft) : totals.kcal)}</strong>
              <span>{left ? (kcalLeft >= 0 ? s.caloriesLeft : s.caloriesOver) : s.caloriesEaten}</span>
            </div>
          </div>

          <p className="nu-section">
            <span>{s.nutrients}</span>
            <span>{left ? s.pctLeft : s.pctGoal}</span>
          </p>
          <ul className="nu-rows">
            {shown.map((r) => (
              <li key={r.key} className={r.sub ? 'nu-row is-sub' : 'nu-row'}>
                <span className="nu-name">{r.label}</span>
                <span className="nu-amount">{amount(r)}</span>
                {r.kind === 'none' ? (
                  <span className="nu-dv is-empty" />
                ) : (
                  <span className="nu-dv" data-stage={stage(r.have, r.goal, r.max)}>
                    {pill(r)}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <p className="nu-section">
            <span>{s.groups}</span>
          </p>
          <ul className="nu-grid">
            {GROUP_KEYS.map((k) => {
              const target = plan.servings[k].min
              return (
                <li key={k} data-stage={stage(totals[k], target, Infinity)}>
                  <span>{s[k]}</span>
                  <strong>{groupText(totals[k], target)}</strong>
                </li>
              )
            })}
          </ul>

          <p className="nu-note">{s.footnote}</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}