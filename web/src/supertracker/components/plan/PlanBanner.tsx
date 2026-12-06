import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { QUICK_KEY, type PlanDay, type PlanMealKey } from '../../api/plan/planApi'
import { ST_PLANNER } from '../../strings/plan/planner'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count } from '../../utils/format'

// On Today: the meals planned for today, each logged with one tap. Shown
// until every meal is logged or the banner is hidden.

type Props = {
  day: PlanDay
  onLog: (meal: PlanMealKey | null) => Promise<void>
  onHide: () => Promise<void>
}

export function PlanBanner({ day, onLog, onHide }: Props) {
  const p = useStrings(ST_PLANNER)
  const t = useStrings(ST_TRACKER)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (day.hidden || day.meals.length === 0 || day.meals.every((m) => m.logged)) return null

  const open = day.meals.filter((m) => !m.logged).length
  const name = (meal: PlanMealKey) => (meal === QUICK_KEY ? t.quickAdded : t.meals[meal])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage(null)
    try {
      await action()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="st2-planbanner" role="status">
      <p className="st2-planbanner-title">
        {p.bannerStart} {day.meals.length} {day.meals.length === 1 ? p.mealWord : p.mealsWord} {p.bannerEnd}
      </p>
      <p className="st2-planbanner-hint">{p.bannerHint}</p>
      <ul className="st2-planbanner-list">
        {day.meals.map((m) => (
          <li key={m.meal} className="st2-planbanner-row">
            <span>
              {name(m.meal)}, {count(m.kcal)} {p.cal}
            </span>
            {m.logged ? (
              <span className="st2-planbanner-done">✓ {p.logged}</span>
            ) : (
              <button
                type="button"
                className="st2-chip is-on"
                disabled={busy}
                onClick={() => void run(() => onLog(m.meal))}
              >
                {busy ? p.logging : p.logMeal}
              </button>
            )}
          </li>
        ))}
      </ul>
      {message !== null && <p className="st2-error">{message}</p>}
      <div className="st2-planbanner-actions">
        {open > 1 && (
          <button type="button" className="st2-meal-copy" disabled={busy} onClick={() => void run(() => onLog(null))}>
            {p.logAll}
          </button>
        )}
        <button type="button" className="st2-meal-copy" disabled={busy} onClick={() => void run(onHide)}>
          {p.hide}
        </button>
      </div>
    </section>
  )
}