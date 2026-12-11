import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { PLAN_DAYS } from '../../api/plan/planApi'
import { ST_PLANNER } from '../../strings/plan/planner'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, dayLabel, todayKey } from '../../utils/dates'
import '../../styles/plan/planDay.css'

// Copy this plan on a future day: pick a day up to 14 days ahead and copy
// the plan's foods there. Shown at the bottom of the Home page.

type Props = {
  date: string
  hasFood: boolean
  onCopy: (toDate: string) => Promise<number>
}

export function PlanCopy({ date, hasFood, onCopy }: Props) {
  const t = useStrings(ST_TRACKER)
  const p = useStrings(ST_PLANNER)
  const [copyTo, setCopyTo] = useState('')
  const [copying, setCopying] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const today = todayKey()
  const days = Array.from({ length: PLAN_DAYS + 1 }, (_, i) => addDays(today, i)).filter((d) => d !== date)
  const label = (d: string) => dayLabel(d, t.locale, { today: t.today, yesterday: t.yesterday })

  async function copy(e: FormEvent) {
    e.preventDefault()
    if (copyTo === '') return
    if (!hasFood) {
      setNotice(p.nothingToCopy)
      return
    }
    setCopying(true)
    setNotice(null)
    try {
      const n = await onCopy(copyTo)
      setNotice(`${p.copied} ${n} ${p.items} ${label(copyTo)}.`)
      setCopyTo('')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '')
    } finally {
      setCopying(false)
    }
  }

  return (
    <>
      <h2 className="st2h-section">{p.copyTitle}</h2>
      <form className="st2pv-copy" onSubmit={copy}>
        <label className="visually-hidden" htmlFor="st2-plan-copy">
          {p.copyLabel}
        </label>
        <select id="st2-plan-copy" className="st2-input" value={copyTo} onChange={(e) => setCopyTo(e.target.value)}>
          <option value="">{p.copyChoose}</option>
          {days.map((d) => (
            <option key={d} value={d}>
              {label(d)}
            </option>
          ))}
        </select>
        <button type="submit" className="st2pv-copy-btn" disabled={copying || copyTo === ''}>
          {copying ? p.copying : p.copy}
        </button>
      </form>
      {notice !== null && (
        <p className="st2-hint" role="status">
          {notice}
        </p>
      )}
    </>
  )
}