import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { MEALS, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import { PLAN_DAYS, type PlanDay } from '../../api/plan/planApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { ST_PLANNER } from '../../strings/plan/planner'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, dayLabel, todayKey } from '../../utils/dates'
import { MealSection } from './MealSection'

// A future day as a plan on the website, inside the Eat column: the plan
// note, Add food, the planned meals and Copy this plan. The day panel
// beside it shows the day, calories and food groups. The app shows plan
// days on the Home page instead (components/home/Today.tsx).

type Props = {
  date: string
  plan: Plan
  day: PlanDay | null
  error: string | null
  bare?: boolean
  onDateChange: (date: string) => void
  onRetry: () => void
  onAddFood: (meal: Meal) => void
  onQuickVegetables: () => void
  onRemove: (id: number) => void
  onEdit: (entry: DayEntry) => void
  onCopy: (toDate: string) => Promise<number>
}

export function PlanDayView({
  date,
  day,
  error,
  onRetry,
  onAddFood,
  onQuickVegetables,
  onRemove,
  onEdit,
  onCopy,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const p = useStrings(ST_PLANNER)
  const [copyTo, setCopyTo] = useState('')
  const [copying, setCopying] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const entries = day?.entries ?? []
  const quick = entries.filter((e) => e.meal === null)
  const today = todayKey()
  const copyDays = Array.from({ length: PLAN_DAYS + 1 }, (_, i) => addDays(today, i)).filter((d) => d !== date)
  const label = (d: string) => dayLabel(d, t.locale, { today: t.today, yesterday: t.yesterday })

  async function copy(e: FormEvent) {
    e.preventDefault()
    if (copyTo === '') return
    if (entries.length === 0) {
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
    <div className="st2-today">
      <p className="st2-plan-note">{p.note}</p>

      {error !== null ? (
        <section className="st2-panel">
          <p className="st2-error">{error || p.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onRetry}>
            {p.retry}
          </button>
        </section>
      ) : (
        <>
          <div className="st2-today-actions">
            <button type="button" className="st2-start" onClick={() => onAddFood('breakfast')}>
              {t.addFood}
            </button>
            <button type="button" className="st2-secondary" onClick={onQuickVegetables}>
              {t.quickVeg}
            </button>
          </div>

          <div className="st2-meals">
            {MEALS.map((meal) => (
              <MealSection
                key={meal}
                title={t.meals[meal]}
                entries={entries.filter((e) => e.meal === meal)}
                onAdd={() => onAddFood(meal)}
                addLabel={`${t.addTo} ${t.meals[meal].toLowerCase()}`}
                onRemove={onRemove}
                onEdit={onEdit}
              />
            ))}
            {quick.length > 0 && (
              <MealSection title={t.quickAdded} entries={quick} onRemove={onRemove} onEdit={onEdit} />
            )}
          </div>

          <section className="st2-plan-section">
            <h2 className="st2-plan-h2">{p.copyTitle}</h2>
            <form className="st2-plan-copy" onSubmit={copy}>
              <label className="visually-hidden" htmlFor="st2-plan-copy">
                {p.copyLabel}
              </label>
              <select
                id="st2-plan-copy"
                className="st2-input"
                value={copyTo}
                onChange={(e) => setCopyTo(e.target.value)}
              >
                <option value="">{p.copyChoose}</option>
                {copyDays.map((d) => (
                  <option key={d} value={d}>
                    {label(d)}
                  </option>
                ))}
              </select>
              <button type="submit" className="st2-chip is-on" disabled={copying || copyTo === ''}>
                {copying ? p.copying : p.copy}
              </button>
            </form>
            {notice !== null && (
              <p className="st2-hint" role="status">
                {notice}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  )
}