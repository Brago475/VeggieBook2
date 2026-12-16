import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { copyMeal, getDay, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, longDate } from '../../utils/dates'
import { count } from '../../utils/format'
import { MealPills } from '../common/MealPills'

// Look up's Past meals: the chosen meal from the last 7 days before the day
// being viewed. Copy adds that meal's foods to the same meal on this day.

type Props = {
  date: string
  meal: Meal
  onMeal: (meal: Meal) => void
  onCopied: (message: string) => void
}

type Row = { date: string; entries: DayEntry[] }

const DAYS = 7

export function PastMeals({ date, meal, onMeal, onCopied }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setRows(null)
    setError(null)
    const dates = Array.from({ length: DAYS }, (_, i) => addDays(date, -(i + 1)))
    Promise.all(dates.map((d) => getDay(d)))
      .then((days) => {
        if (!live) return
        setRows(
          days
            .map((d, i) => ({ date: dates[i], entries: d.entries.filter((e) => e.meal === meal) }))
            .filter((r) => r.entries.length > 0),
        )
      })
      .catch((err) => {
        if (live) setError(err instanceof Error ? err.message : '')
      })
    return () => {
      live = false
    }
  }, [date, meal])

  async function copy(row: Row) {
    setBusy(row.date)
    setError(null)
    try {
      const res = await copyMeal(date, row.date, meal)
      if (res.copied === 0) setError(h.nothingCopied)
      else onCopied(`${h.copied}: ${t.meals[meal]}, ${longDate(row.date, t.locale)}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <MealPills value={meal} onChange={(m) => m && onMeal(m)} />
      <p className="st2-hint">{h.pastHint}</p>
      {error !== null && (
        <p className="st2-error" role="alert">
          {error}
        </p>
      )}
      {rows === null ? (
        error === null && <p className="st2-hint">{h.loading}</p>
      ) : rows.length === 0 ? (
        <p className="st2-hint">{h.noPast}</p>
      ) : (
        <ul className="st2lu-cards">
          {rows.map((r) => {
            const kcal = r.entries.reduce((s, e) => s + e.amounts.kcal, 0)
            return (
              <li key={r.date}>
                <div className="st2tl-card">
                  <div className="st2tl-text st2lu-past">
                    <strong>{longDate(r.date, t.locale)}</strong>
                    <span className="st2lu-past-foods">{r.entries.map((e) => e.name).join(', ')}</span>
                    <span className="st2tl-tags">
                      <span className="st2tl-chip">
                        {r.entries.length} {r.entries.length === 1 ? h.foodOne : h.foods}
                      </span>
                      <span className="st2tl-chip">
                        {count(kcal)} {t.cal}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="st2tl-btn is-start"
                    disabled={busy !== null}
                    onClick={() => void copy(r)}
                  >
                    {busy === r.date ? h.copying : h.copy}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}