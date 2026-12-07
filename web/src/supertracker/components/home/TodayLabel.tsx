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
import { GroupIcon } from '../common/GroupIcons'
import '../../../styles/dialog.css'
import '../../styles/home/label.css'

// The day's nutrition facts. Two tabs switch between what was eaten so far
// and what is left of the day's plan: calories, nutrients with their share
// of the goal, and food group servings.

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

export function TodayLabel({ date, plan, totals, onClose }: Props) {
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

  function groupText(have: number, target: number): string {
    if (!left) return `${servings(quarter(have))} ${s.of} ${servings(target)}`
    return have >= target ? s.met : `${servings(quarter(target - have))} ${s.more}`
  }

  const shown = left ? rows.filter((r) => r.kind !== 'none') : rows
  const over = left && kcalLeft < 0

  return createPortal(
    <div className="dialog-overlay st2n-overlay" onClick={onClose}>
      <div
        className="dialog st2n"
        role="dialog"
        aria-modal="true"
        aria-labelledby="st2n-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="st2n-head">
          <span className="st2n-sprout" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-5 6-5 0 3-2 5-6 5z" />
            </svg>
          </span>
          <h2 className="st2n-title" id="st2n-title">
            {s.facts}
          </h2>
          <button ref={closeRef} type="button" className="st2n-close" aria-label={s.close} onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="st2n-body">
          <p className="st2n-plan">
            {s.planSource}, <strong>{count(goal)} {s.calories}</strong>
          </p>

          <div className="st2n-tabs" role="group" aria-label={s.facts}>
            <button type="button" className={`st2n-tab${left ? '' : ' is-on'}`} aria-pressed={!left} onClick={() => setLeft(false)}>
              {s.title}
            </button>
            <button type="button" className={`st2n-tab${left ? ' is-on' : ''}`} aria-pressed={left} onClick={() => setLeft(true)}>
              {s.whatLeft}
            </button>
          </div>

          <section className="st2n-top">
            <span className="st2n-date">{longDate(date, t.locale)}</span>
            <strong className={`st2n-big${over ? ' is-over' : ''}`}>{count(left ? Math.abs(kcalLeft) : totals.kcal)}</strong>
            <span className="st2n-big-label">
              {left ? (kcalLeft >= 0 ? s.caloriesLeft : s.caloriesOver) : s.caloriesEaten}
            </span>
          </section>

          <p className="st2n-section">
            <span>{s.nutrients}</span>
            <span>{left ? s.pctLeft : s.pctGoal}</span>
          </p>
          <ul className="st2n-rows">
            {shown.map((r) => (
              <li key={r.key} className={r.sub ? 'st2n-row is-sub' : 'st2n-row'}>
                <span className="st2n-name">{r.label}</span>
                <span className="st2n-amount">{amount(r)}</span>
                {r.kind === 'none' ? (
                  <span className="st2n-pill is-empty" />
                ) : (
                  <span className={`st2n-pill${left ? ' is-wide' : ''}`} data-stage={stage(r.have, r.goal, r.max)}>
                    {pill(r)}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <p className="st2n-section">
            <span>{s.groups}</span>
          </p>
          <ul className="st2n-groups">
            {GROUP_KEYS.map((k) => {
              const target = plan.servings[k].min
              return (
                <li key={k} className="st2n-group" data-stage={stage(totals[k], target, Infinity)}>
                  <span className="st2n-group-icon" aria-hidden="true">
                    <GroupIcon name={k} />
                  </span>
                  <span className="st2n-group-name">{s[k]}</span>
                  <strong className="st2n-group-value">{groupText(totals[k], target)}</strong>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  )
}