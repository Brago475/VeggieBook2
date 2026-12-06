import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Units } from '../../api/common/superTrackerApi'
import { useReport } from '../../hooks/reports/useReport'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate, todayKey } from '../../utils/dates'
import { presetRange, validRange, type ReportRange } from '../../utils/reportRange'
import { ReportActivity } from './ReportActivity'
import { ReportCalories } from './ReportCalories'
import { ReportJournal } from './ReportJournal'
import { ReportNutrients } from './ReportNutrients'
import { ReportWeight } from './ReportWeight'

// My Reports: pick a range (last 7 days, last 30 days or custom), then
// calories, food groups, nutrients, meals, activity, weight and journal.

type Props = {
  units: Units
  onBack: () => void
}

type Mode = 'week' | 'month' | 'custom'

export function ReportsScreen({ units, onBack }: Props) {
  const r = useStrings(ST_REPORTS)
  const t = useStrings(ST_TRACKER)
  const today = todayKey()
  const [mode, setMode] = useState<Mode>('week')
  const [range, setRange] = useState<ReportRange>(() => presetRange(7, today))
  const [fromText, setFromText] = useState(range.from)
  const [toText, setToText] = useState(range.to)
  const [message, setMessage] = useState<string | null>(null)
  const report = useReport(range.from, range.to)

  function pick(next: Mode) {
    setMode(next)
    setMessage(null)
    if (next === 'week') setRange(presetRange(7, today))
    if (next === 'month') setRange(presetRange(30, today))
  }

  function applyCustom(e: FormEvent) {
    e.preventDefault()
    if (!validRange(fromText, toText, today)) {
      setMessage(r.errRange)
      return
    }
    setMessage(null)
    setRange({ from: fromText, to: toText })
  }

  const chips: [Mode, string][] = [
    ['week', r.last7],
    ['month', r.last30],
    ['custom', r.custom],
  ]
  const data = report.data

  return (
    <div className="st2-rep">
      <button type="button" className="st2-meal-copy st2-rep-back" onClick={onBack}>
        ← {r.back}
      </button>
      <h2 className="st2-plan-h2">{r.title}</h2>

      <div className="st2-rep-chips" role="group" aria-label={r.title}>
        {chips.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`st2-chip${mode === key ? ' is-on' : ''}`}
            aria-pressed={mode === key}
            onClick={() => pick(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'custom' && (
        <form className="st2-rep-custom" onSubmit={applyCustom}>
          <label className="st2-rep-field">
            {r.fromLabel}
            <input
              type="date"
              className="st2-input"
              value={fromText}
              max={today}
              onChange={(ev) => setFromText(ev.target.value)}
            />
          </label>
          <label className="st2-rep-field">
            {r.toLabel}
            <input
              type="date"
              className="st2-input"
              value={toText}
              max={today}
              onChange={(ev) => setToText(ev.target.value)}
            />
          </label>
          <button type="submit" className="st2-chip is-on">
            {r.show}
          </button>
        </form>
      )}
      {message !== null && (
        <p className="st2-error" role="alert">
          {message}
        </p>
      )}

      {report.error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{report.error || r.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={() => void report.reload()}>
            {r.retry}
          </button>
        </div>
      ) : data === null ? (
        <p className="st2-hint">{r.loading}</p>
      ) : (
        <>
          <p className="st2-hint">
            {shortDate(data.from, t.locale)} {r.to} {shortDate(data.to, t.locale)}. {data.loggedDays} {r.of}{' '}
            {data.totalDays} {r.daysLogged}.
          </p>
          {data.loggedDays === 0 && <p className="st2-meal-empty">{r.noFood}</p>}
          <ReportCalories report={data} />
          <ReportNutrients report={data} />
          <ReportActivity report={data} />
          <ReportWeight report={data} units={units} />
          <ReportJournal from={data.from} to={data.to} />
        </>
      )}
    </div>
  )
}