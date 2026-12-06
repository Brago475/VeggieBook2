import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { getGoalWeeks, type Goal } from '../../api/goals/goalsApi'
import { ST_GOALS } from '../../strings/goals/goals'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate } from '../../utils/dates'
import { goalSummary } from '../../utils/goalText'
import { DayDots } from '../common/DayDots'
import { GoalWeekBar } from './GoalWeekBar'

// One goal's check-in: this week, a tip, past weeks, Mark as done and
// Remove. Days can be tapped only for goals checked by hand.

type Props = {
  goal: Goal
  title: string
  today: string
  onBack: () => void
  onToggle: (date: string, done: boolean) => Promise<void>
  onComplete: () => Promise<void>
  onRemove: () => Promise<void>
}

export function GoalDetail({ goal, title, today, onBack, onToggle, onComplete, onRemove }: Props) {
  const s = useStrings(ST_GOALS)
  const t = useStrings(ST_TRACKER)
  const [weeks, setWeeks] = useState<Goal[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    getGoalWeeks(goal.id, today)
      .then((rows) => live && setWeeks(rows))
      .catch(() => live && setWeeks([]))
    return () => {
      live = false
    }
  }, [goal.id, today])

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

  const note = goal.week ? s.weeklyNote : goal.auto ? s.autoNote : s.tapNote
  const tip = (goal.presetKey && s.tips[goal.presetKey]) || s.customTip
  const past = (weeks ?? []).slice(1)

  return (
    <div className="st2-goal-screen">
      <button type="button" className="st2-meal-copy st2-goal-back" onClick={onBack}>
        ← {s.back}
      </button>
      <h2 className="st2-plan-h2">{title}</h2>
      <p className="st2-hint">{note}</p>

      <div className="st2-goal-week">
        {goal.week ? (
          <GoalWeekBar week={goal.week} />
        ) : (
          <DayDots
            days={goal.days}
            today={today}
            letters={s.dayLetters}
            names={s.dayNames}
            metWord={s.met}
            busy={busy}
            onToggle={goal.auto ? undefined : (date, done) => void run(() => onToggle(date, done))}
          />
        )}
        <p className="st2-hint">{goalSummary(s, goal, s.daysThisWeek)}</p>
      </div>

      <p className="st2-goal-tip">
        <span className="st2-goal-tip-label">{s.tipLabel}:</span> {tip}
      </p>

      <section className="st2-meal">
        <header className="st2-meal-head">
          <h3 className="st2-meal-title">{s.pastWeeks}</h3>
        </header>
        {weeks === null ? (
          <p className="st2-meal-empty">{s.loadingWeeks}</p>
        ) : past.length === 0 ? (
          <p className="st2-meal-empty">{s.noPast}</p>
        ) : (
          <ul className="st2-meal-list">
            {past.map((w) => (
              <li key={w.weekStart} className="st2-entry">
                <span className="st2-entry-text">
                  <span className="st2-entry-name">
                    {s.weekOf} {shortDate(w.weekStart, t.locale)}
                  </span>
                </span>
                <span className="st2-entry-kcal">{goalSummary(s, w, s.days)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {message !== null && (
        <p className="st2-error" role="alert">
          {message}
        </p>
      )}

      <div className="st2-today-actions">
        <button type="button" className="st2-start" disabled={busy} onClick={() => void run(onComplete)}>
          {busy ? s.saving : s.done}
        </button>
        <button type="button" className="st2-secondary" disabled={busy} onClick={() => void run(onRemove)}>
          {s.remove}
        </button>
      </div>
    </div>
  )
}