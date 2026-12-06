import { useStrings } from '../../../i18n/useStrings'
import type { Goals } from '../../api/goals/goalsApi'
import { ST_GOALS } from '../../strings/goals/goals'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate } from '../../utils/dates'
import { goalTitle } from '../../utils/goalText'
import { GoalCard } from './GoalCard'

// My goals on the Progress tab: this week's goals, Add a goal, and the
// completed list.

type Props = {
  goals: Goals | null
  error: string | null
  today: string
  onRetry: () => void
  onAdd: () => void
  onOpen: (id: number) => void
}

export function GoalsSection({ goals, error, today, onRetry, onAdd, onOpen }: Props) {
  const s = useStrings(ST_GOALS)
  const t = useStrings(ST_TRACKER)

  const targets = new Map((goals?.presets ?? []).map((p) => [p.key, p.target]))
  const title = (presetKey: string | null, customText: string | null) =>
    goalTitle(s, presetKey, customText, presetKey ? (targets.get(presetKey) ?? null) : null)

  return (
    <section className="st2-plan-section">
      <div className="st2-goals-head">
        <h2 className="st2-plan-h2">{s.title}</h2>
        {goals && (
          <span className="st2-hint">
            {goals.active.length} {s.of} {goals.maxActive}
          </span>
        )}
      </div>

      {error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{error || s.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onRetry}>
            {s.retry}
          </button>
        </div>
      ) : goals === null ? (
        <p className="st2-hint">{s.loading}</p>
      ) : (
        <>
          <p className="st2-hint">
            {s.weekOf} {shortDate(goals.weekStart, t.locale)}
          </p>

          {goals.active.length === 0 ? (
            <p className="st2-meal-empty">{s.empty}</p>
          ) : (
            <ul className="st2-goal-list">
              {goals.active.map((g) => (
                <GoalCard
                  key={g.id}
                  goal={g}
                  title={title(g.presetKey, g.customText)}
                  today={today}
                  onOpen={() => onOpen(g.id)}
                />
              ))}
            </ul>
          )}

          {goals.active.length < goals.maxActive ? (
            <button type="button" className="st2-meal-add" onClick={onAdd}>
              {s.add}
            </button>
          ) : (
            <p className="st2-hint">{s.full}</p>
          )}

          {goals.completed.length > 0 && (
            <section className="st2-meal">
              <header className="st2-meal-head">
                <h3 className="st2-meal-title">{s.completedTitle}</h3>
              </header>
              <ul className="st2-meal-list">
                {goals.completed.map((c) => (
                  <li key={c.id} className="st2-entry">
                    <span className="st2-entry-text">
                      <span className="st2-entry-name">{title(c.presetKey, c.customText)}</span>
                    </span>
                    <span className="st2-entry-kcal">
                      {s.finished} {shortDate(c.completedAt.slice(0, 10), t.locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </section>
  )
}