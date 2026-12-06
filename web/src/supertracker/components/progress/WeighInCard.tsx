import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Units } from '../../api/common/superTrackerApi'
import type { WeighIns } from '../../api/progress/weighInApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { longDate } from '../../utils/dates'
import { displayWeight, parseWeight, weightLimits } from '../../utils/units'

// This week's weigh-in: the saved weight with Change, or a form to enter it.

type Props = {
  data: WeighIns
  units: Units
  locale: string
  onSave: (weightKg: number) => Promise<void>
  onEdit: (id: number, weightKg: number) => Promise<void>
}

export function WeighInCard({ data, units, locale, onSave, onEdit }: Props) {
  const p = useStrings(ST_PROGRESS)
  const current = data.thisWeek
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const unit = units === 'us' ? p.lb : p.kg

  function startChange() {
    if (current === null) return
    setText(String(displayWeight(current.weightKg, units)))
    setMessage(null)
    setOpen(true)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const kg = parseWeight(text, units)
    if (kg === null) {
      const limits = weightLimits(units)
      setMessage(`${p.errWeight} ${limits.min} ${p.to} ${limits.max} ${unit}.`)
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      if (current !== null) await onEdit(current.id, kg)
      else await onSave(kg)
      setOpen(false)
      setText('')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="st2-wi-card">
      <p className="st2-wi-label">{p.thisWeek}</p>

      {current !== null && !open ? (
        <div className="st2-wi-saved">
          <p className="st2-wi-big">
            {displayWeight(current.weightKg, units)} {unit}
          </p>
          <p className="st2-hint">
            {p.weighedOn} {longDate(current.weighedOn, locale)}
          </p>
          <button type="button" className="st2-secondary" onClick={startChange}>
            {p.change}
          </button>
        </div>
      ) : (
        <>
          {current === null && <p className="st2-hint">{p.notYet}</p>}
          <form className="st2-wi-form" onSubmit={submit}>
            <label className="visually-hidden" htmlFor="st2-wi-weight">
              {p.weightLabel}
            </label>
            <input
              id="st2-wi-weight"
              className="st2-input st2-wi-input"
              inputMode="decimal"
              placeholder={p.weightLabel}
              value={text}
              onChange={(ev) => setText(ev.target.value)}
            />
            <span className="st2-unit">{unit}</span>
            <button type="submit" className="st2-chip is-on" disabled={saving}>
              {saving ? p.saving : p.save}
            </button>
            {current !== null && (
              <button type="button" className="st2-meal-copy" onClick={() => setOpen(false)}>
                {p.cancel}
              </button>
            )}
          </form>
        </>
      )}

      {message !== null && (
        <p className="st2-error" role="alert">
          {message}
        </p>
      )}
      <p className="st2-hint">{p.planNote}</p>
    </div>
  )
}