import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { MEALS, NO_AMOUNTS, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import { PLAN_DAYS, type PlanDay } from '../../api/plan/planApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { ST_PLANNER } from '../../strings/plan/planner'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, dayLabel, todayKey } from '../../utils/dates'
import { count, servings, tenth } from '../../utils/format'
import { DayNav } from '../common/DayNav'
import { GroupBar } from '../common/GroupBar'
import { WeekRings } from '../home/WeekRings'
import { MealSection } from './MealSection'
import '../../styles/home/home.css'

// A future day as a plan: the same day bar and week rings as Home, then
// calories and food groups planned against My plan, the planned meals, and
// Copy this plan to another day.
// bare: the page already shows the day, calories and food groups (the
// website's day panel), so those are left out here.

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
  plan,
  day,
  error,
  bare = false,
  onDateChange,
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

  const totals = day?.totals ?? NO_AMOUNTS
  const entries = day?.entries ?? []
  const left = plan.calories - totals.kcal
  const pct = plan.calories > 0 ? Math.min(100, Math.round((totals.kcal / plan.calories) * 100)) : 0
  const s = plan.servings
  const quick = entries.filter((e) => e.meal === null)

  const today = todayKey()
  const copyDays = Array.from({ length: PLAN_DAYS + 1 }, (_, i) => addDays(today, i)).filter((d) => d !== date)

  function changeDay(next: string) {
    setNotice(null)
    onDateChange(next)
  }

  function servingRow(label: string, have: number, goal: number) {
    return (
      <GroupBar
        key={label}
        label={label}
        have={have}
        goal={goal}
        met={have >= goal}
        text={`${tenth(have)} ${t.of} ${servings(goal)} ${t.servings}`}
      />
    )
  }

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
      setNotice(`${p.copied} ${n} ${p.items} ${dayLabel(copyTo, t.locale, { today: t.today, yesterday: t.yesterday })}.`)
      setCopyTo('')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '')
    } finally {
      setCopying(false)
    }
  }

  return (
    <div className={bare ? 'st2-today' : 'st2-today st2h-today'}>
      {!bare && (
        <>
          <DayNav date={date} onChange={changeDay} />
          <WeekRings date={date} goal={plan.calories} dayKcal={totals.kcal} onChange={changeDay} />
        </>
      )}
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
          {!bare && (
            <section className="st2-cal">
              <p className="st2-cal-big">
                {count(totals.kcal)} <span>{p.caloriesPlanned}</span>
              </p>
              <div className="st2-bar" aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </div>
              <p className="st2-hint">
                {count(Math.abs(left))} {left >= 0 ? p.leftInPlan : p.overPlan} ({count(plan.calories)})
              </p>
            </section>
          )}

          <div className="st2-today-actions">
            <button type="button" className="st2-start" onClick={() => onAddFood('breakfast')}>
              {t.addFood}
            </button>
            <button type="button" className="st2-secondary" onClick={onQuickVegetables}>
              {t.quickVeg}
            </button>
          </div>

          {!bare && (
            <section className="st2-plan-section">
              <h2 className="st2-plan-h2">{p.groupsTitle}</h2>
              <ul className="st2-grows">
                {servingRow(t.vegetables, totals.vegetables, s.vegetables.min)}
                {servingRow(t.fruits, totals.fruits, s.fruits.min)}
                {servingRow(t.dairy, totals.dairy, s.dairy.min)}
                {servingRow(t.wholeGrains, totals.wholeGrains, s.wholeGrains.min)}
                <GroupBar
                  label={t.protein}
                  have={totals.proteinG}
                  goal={plan.proteinGrams.min}
                  met={totals.proteinG >= plan.proteinGrams.min}
                  text={`${count(totals.proteinG)} ${t.of} ${plan.proteinGrams.min} ${t.grams}`}
                />
                {servingRow(t.healthyFats, totals.healthyFats, s.healthyFats.min)}
              </ul>
            </section>
          )}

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
                    {dayLabel(d, t.locale, { today: t.today, yesterday: t.yesterday })}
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