import { useState, type CSSProperties, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { parseMinutes, type ActivityDay, type ActivityEntry } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { count } from '../../utils/format'

// Activity on Today: the week's minutes against 150 as a ring, muscle
// strengthening days, and the day's activities. Tap an activity to change
// its minutes.

type Props = {
  day: ActivityDay | null
  error: string | null
  onRetry: () => void
  onAdd: () => void
  onRemove: (id: number) => void
  onEdit: (id: number, minutes: number) => Promise<void>
}

export function ActivitySection({ day, error, onRetry, onAdd, onRemove, onEdit }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const [editing, setEditing] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const week = day?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const met = counted >= goal
  const pct = goal > 0 ? Math.min(100, Math.round((counted / goal) * 100)) : 0
  const entries = day?.entries ?? []
  const dayMinutes = entries.reduce((sum, e) => sum + e.minutes, 0)

  function startEdit(entry: ActivityEntry) {
    setEditing(entry.id)
    setText(String(entry.minutes))
    setMessage(null)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (editing === null) return
    const minutes = parseMinutes(text)
    if (minutes === null) {
      setMessage(a.errMinutes)
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      await onEdit(editing, minutes)
      setEditing(null)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="st2-plan-section">
      <h2 className="st2-plan-h2">{a.title}</h2>

      {error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{error || a.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onRetry}>
            {a.retry}
          </button>
        </div>
      ) : (
        <>
          <div className="st2-act-week">
            <div
              className={`st2-act-ring${met ? ' is-met' : ''}`}
              style={{ '--pct': pct } as CSSProperties}
              role="img"
              aria-label={`${count(counted)} ${a.of} ${goal} ${a.minutesThisWeek}`}
            >
              <span className="st2-act-ring-inner" aria-hidden="true">
                <span className="st2-act-ring-num">{count(counted)}</span>
                <span className="st2-act-ring-of">/ {goal}</span>
              </span>
            </div>
            <div className="st2-act-week-text">
              <p className={`st2-act-week-title${met ? ' is-met' : ''}`}>
                {met ? a.goalMet : `${count(goal - counted)} ${a.minutesToGo}`}
              </p>
              <p className="st2-hint">
                {a.moderate} {count(week?.moderateMinutes ?? 0)} {a.min}, {a.vigorous.toLowerCase()}{' '}
                {count(week?.vigorousMinutes ?? 0)} {a.min}
              </p>
              <p className="st2-hint">
                {a.muscleDays}: {week?.muscleDays ?? 0} {a.of} {week?.muscleGoal ?? 2}
              </p>
              <p className="st2-hint">{a.rule}</p>
            </div>
          </div>

          <section className="st2-meal">
            <header className="st2-meal-head">
              <h3 className="st2-meal-title">{a.dayTitle}</h3>
              <span className="st2-meal-kcal">
                {count(dayMinutes)} {a.min}
              </span>
            </header>

            {entries.length === 0 ? (
              <p className="st2-meal-empty">{a.nothing}</p>
            ) : (
              <ul className="st2-meal-list">
                {entries.map((e) =>
                  editing === e.id ? (
                    <li key={e.id} className="st2-entry">
                      <form className="st2-act-edit" onSubmit={save}>
                        <span className="st2-entry-name">{e.name}</span>
                        <div className="st2-act-edit-row">
                          <label className="visually-hidden" htmlFor={`st2-act-min-${e.id}`}>
                            {a.minutesLabel}
                          </label>
                          <input
                            id={`st2-act-min-${e.id}`}
                            className="st2-input st2-act-minutes"
                            inputMode="numeric"
                            value={text}
                            onChange={(ev) => setText(ev.target.value)}
                            autoFocus
                          />
                          <span className="st2-unit">{a.min}</span>
                          <button type="submit" className="st2-chip is-on" disabled={saving}>
                            {saving ? a.saving : a.save}
                          </button>
                          <button type="button" className="st2-meal-copy" onClick={() => setEditing(null)}>
                            {a.cancel}
                          </button>
                        </div>
                      </form>
                    </li>
                  ) : (
                    <li key={e.id} className="st2-entry">
                      <button
                        type="button"
                        className="st2-entry-edit"
                        aria-label={`${a.change} ${e.name}`}
                        onClick={() => startEdit(e)}
                      >
                        <span className="st2-entry-text">
                          <span className="st2-entry-name">{e.name}</span>
                          <span className="st2-act-meta">
                            <span className={`st2-act-tag is-${e.intensity}`}>{a[e.intensity]}</span>
                            {e.muscle && <span className="st2-act-tag is-muscle">{a.muscleTag}</span>}
                          </span>
                        </span>
                      </button>
                      <span className="st2-entry-kcal">
                        {e.minutes} {a.min}
                      </span>
                      <button
                        type="button"
                        className="st2-entry-remove"
                        aria-label={`${a.remove} ${e.name}`}
                        onClick={() => onRemove(e.id)}
                      >
                        ×
                      </button>
                    </li>
                  ),
                )}
              </ul>
            )}

            {message !== null && (
              <p className="st2-hint st2-act-message" role="status">
                {message}
              </p>
            )}

            <button type="button" className="st2-meal-add" onClick={onAdd}>
              + {a.addActivity}
            </button>
          </section>
        </>
      )}
    </section>
  )
}