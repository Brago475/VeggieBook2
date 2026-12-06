import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Units } from '../../api/common/superTrackerApi'
import type { WeighIn } from '../../api/progress/weighInApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { shortDate } from '../../utils/dates'
import { displayWeight, parseWeight, weightLimits } from '../../utils/units'

// Every weigh-in, newest first, with the change from the one before. Tap a
// week to fix its weight. Changes are shown without good or bad colors.

type Props = {
  entries: WeighIn[]
  units: Units
  locale: string
  onEdit: (id: number, weightKg: number) => Promise<void>
  onRemove: (id: number) => Promise<void>
}

export function WeighInHistory({ entries, units, locale, onEdit, onRemove }: Props) {
  const p = useStrings(ST_PROGRESS)
  const [editing, setEditing] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const unit = units === 'us' ? p.lb : p.kg

  function changeText(changeKg: number | null): string {
    if (changeKg === null) return p.first
    const value = displayWeight(changeKg, units)
    if (value === 0) return p.noChange
    return `${value > 0 ? '+' : '-'}${Math.abs(value)} ${unit} ${p.fromLastWeek}`
  }

  function startEdit(entry: WeighIn) {
    setEditing(entry.id)
    setText(String(displayWeight(entry.weightKg, units)))
    setMessage(null)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (editing === null) return
    const kg = parseWeight(text, units)
    if (kg === null) {
      const limits = weightLimits(units)
      setMessage(`${p.errWeight} ${limits.min} ${p.to} ${limits.max} ${unit}.`)
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      await onEdit(editing, kg)
      setEditing(null)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="st2-meal">
      <header className="st2-meal-head">
        <h3 className="st2-meal-title">{p.historyTitle}</h3>
      </header>

      {entries.length === 0 ? (
        <p className="st2-meal-empty">{p.noHistory}</p>
      ) : (
        <ul className="st2-meal-list">
          {entries.map((e) => {
            const week = `${p.weekOf} ${shortDate(e.weekStart, locale)}`
            return editing === e.id ? (
              <li key={e.id} className="st2-entry">
                <form className="st2-act-edit" onSubmit={save}>
                  <span className="st2-entry-name">{week}</span>
                  <div className="st2-act-edit-row">
                    <label className="visually-hidden" htmlFor={`st2-wi-edit-${e.id}`}>
                      {p.weightLabel}
                    </label>
                    <input
                      id={`st2-wi-edit-${e.id}`}
                      className="st2-input st2-wi-input"
                      inputMode="decimal"
                      value={text}
                      onChange={(ev) => setText(ev.target.value)}
                      autoFocus
                    />
                    <span className="st2-unit">{unit}</span>
                    <button type="submit" className="st2-chip is-on" disabled={saving}>
                      {saving ? p.saving : p.saveEdit}
                    </button>
                    <button type="button" className="st2-meal-copy" onClick={() => setEditing(null)}>
                      {p.cancel}
                    </button>
                  </div>
                </form>
              </li>
            ) : (
              <li key={e.id} className="st2-entry">
                <button
                  type="button"
                  className="st2-entry-edit"
                  aria-label={`${p.editFor} ${shortDate(e.weekStart, locale)}`}
                  onClick={() => startEdit(e)}
                >
                  <span className="st2-entry-text">
                    <span className="st2-entry-name">{week}</span>
                    <span className="st2-wi-change">{changeText(e.changeKg)}</span>
                  </span>
                </button>
                <span className="st2-entry-kcal">
                  {displayWeight(e.weightKg, units)} {unit}
                </span>
                <button
                  type="button"
                  className="st2-entry-remove"
                  aria-label={`${p.removeFor} ${shortDate(e.weekStart, locale)}`}
                  onClick={() => void onRemove(e.id)}
                >
                  ×
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {message !== null && (
        <p className="st2-hint st2-act-message" role="status">
          {message}
        </p>
      )}
    </section>
  )
}