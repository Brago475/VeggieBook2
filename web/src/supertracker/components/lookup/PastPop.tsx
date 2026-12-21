import { useState, type CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { copyMeal, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import { usePastMeals, type PastRow } from '../../hooks/lookup/usePastMeals'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { addEntry, canAddEntry } from '../../utils/addEntry'
import { dayLabel } from '../../utils/dates'
import { entryTone } from '../../utils/entryTone'
import { toneColors } from '../../utils/foodPop'
import { count } from '../../utils/format'
import { portionAmount } from '../../utils/portionText'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'
import '../../styles/lookup/pastCombos.css'

// Past meals pop-up: the chosen meal from the last 7 days. A meal opens in
// place to show its foods, each with +, and Copy all.

const MAX_SQUARES = 8

type Props = {
  date: string
  dayName: string
  meal: Meal
  target: FoodTarget
  onMeal: (meal: Meal) => void
  onAdded: (message: string) => void
  onClose: () => void
}

function dateParts(date: string, locale: string): { day: string; month: string } {
  const d = new Date(`${date}T12:00:00`)
  return { day: String(d.getDate()), month: d.toLocaleString(locale, { month: 'short' }).toUpperCase() }
}

export function PastPop({ date, dayName, meal, target, onMeal, onAdded, onClose }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)
  const { rows, error: loadError } = usePastMeals(date, meal)
  const [open, setOpen] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const mealName = t.meals[meal].toLowerCase()
  const where = `${t.meals[meal]}, ${dayName}`

  function label(row: PastRow): string {
    return `${t.meals[meal]}, ${dayLabel(row.date, t.locale, { today: t.today, yesterday: t.yesterday })}`
  }

  async function copy(row: PastRow) {
    setBusy(`copy-${row.date}`)
    setError(null)
    try {
      const res = await copyMeal(date, row.date, meal)
      if (res.copied === 0) setError(h.nothingCopied)
      else onAdded(`${h.copied}: ${label(row)} (${where})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(null)
    }
  }

  async function addOne(e: DayEntry) {
    setBusy(`entry-${e.id}`)
    setError(null)
    try {
      await addEntry(target, date, e, meal, h.noPortion)
      onAdded(`${t.added}: ${e.name}, ${portionAmount(e.quantity, e.portion)} (${where})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(null)
    }
  }

  return (
    <PopShell option="past" title={h.options.past} sub={L.pastSub} onClose={onClose}>
      <div className="st2-lp-tools">
        <div className="st2-lp-bar">
          <span className="st2-pop-label">{L.mealLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="st2-lp-body">
        {error !== null && <p className="st2-pop-error">{error}</p>}
        {loadError !== null ? (
          <p className="st2-lp-note">{loadError}</p>
        ) : rows === null ? (
          <p className="st2-lp-note">{h.loading}</p>
        ) : rows.length === 0 ? (
          <p className="st2-lp-note">{h.noPast}</p>
        ) : (
          <ul className="st2-pm-list">
            {rows.map((row) => {
              const isOpen = open === row.date
              const kcal = row.entries.reduce((s, e) => s + e.amounts.kcal, 0)
              const parts = dateParts(row.date, t.locale)
              return (
                <li key={row.date} className={isOpen ? 'st2-pm-item is-open' : 'st2-pm-item'}>
                  <button
                    type="button"
                    className="st2-pm-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : row.date)}
                  >
                    <span className="st2-pm-date" aria-hidden="true">
                      <strong>{parts.day}</strong>
                      <span>{parts.month}</span>
                    </span>
                    <span className="st2-pm-text">
                      <strong>{label(row)}</strong>
                      <span className="st2-pm-meta">
                        <span className="st2-pm-squares" aria-hidden="true">
                          {row.entries.slice(0, MAX_SQUARES).map((e) => (
                            <i key={e.id} style={{ background: toneColors(entryTone(e.amounts)).fill }} />
                          ))}
                        </span>
                        {L.foodsCal(row.entries.length, count(kcal))}
                      </span>
                    </span>
                    <svg className="st2-pm-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  {isOpen && (
                    <div className="st2-pm-body">
                      <ul className="st2-pm-foods">
                        {row.entries.map((e) => (
                          <li key={e.id} className="st2-pm-food">
                            <i
                              className="st2-pm-tile"
                              style={{ '--tone': toneColors(entryTone(e.amounts)).fill } as CSSProperties}
                              aria-hidden="true"
                            />
                            <span className="st2-lp-text">
                              <strong>{e.name}</strong>
                              <span>
                                {portionAmount(e.quantity, e.portion)}, {count(e.amounts.kcal)} {t.cal}
                              </span>
                            </span>
                            {canAddEntry(e) && (
                              <button
                                type="button"
                                className="st2-lp-plus"
                                disabled={busy !== null}
                                aria-label={L.addNamed(e.name)}
                                onClick={() => void addOne(e)}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M12 5v14M5 12h14" />
                                </svg>
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="st2-pm-copy"
                        disabled={busy !== null}
                        onClick={() => void copy(row)}
                      >
                        <span>{busy === `copy-${row.date}` ? h.copying : L.copyAll(mealName)}</span>
                        <span className="st2-pm-copy-cal">
                          {count(kcal)} {t.cal}
                        </span>
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </PopShell>
  )
}