import { useState, type CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import { copyMeal, type DayEntry, type Meal } from '@web/supertracker/api/food/foodLogApi'
import type { FoodTarget } from '@web/supertracker/api/food/foodTarget'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { dayLabel } from '@web/supertracker/utils/dates'
import { count } from '@web/supertracker/utils/format'
import { usePastMeals, type PastRow } from '../../../hooks/usePastMeals'
import { LOOKUP } from '../../../strings/lookup'
import { addEntry, canAddEntry } from '../../../utils/addEntry'
import { entryTone } from '../../../utils/entryTone'
import { toneColors } from '../../../utils/foodPop'
import { portionAmount } from '../../../utils/portionText'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'
import '../../../styles/lookup/pastCombos.css'

// Past meals pop-up: the chosen meal from the last 7 days. A meal opens in
// place to show its foods, each with +, and Copy all (the app's Copy).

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
    <PopShell option="past" title={h.options.past} sub={LOOKUP.pastSub} onClose={onClose}>
      <div className="stw-lp-tools">
        <div className="stw-lp-bar">
          <span className="stw-pop-label">{LOOKUP.mealLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="stw-lp-body">
        {error !== null && <p className="stw-pop-error">{error}</p>}
        {loadError !== null ? (
          <p className="stw-lp-note">{loadError}</p>
        ) : rows === null ? (
          <p className="stw-lp-note">{h.loading}</p>
        ) : rows.length === 0 ? (
          <p className="stw-lp-note">{h.noPast}</p>
        ) : (
          <ul className="stw-pm-list">
            {rows.map((row) => {
              const isOpen = open === row.date
              const kcal = row.entries.reduce((s, e) => s + e.amounts.kcal, 0)
              const parts = dateParts(row.date, t.locale)
              return (
                <li key={row.date} className={isOpen ? 'stw-pm-item is-open' : 'stw-pm-item'}>
                  <button
                    type="button"
                    className="stw-pm-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : row.date)}
                  >
                    <span className="stw-pm-date" aria-hidden="true">
                      <strong>{parts.day}</strong>
                      <span>{parts.month}</span>
                    </span>
                    <span className="stw-pm-text">
                      <strong>{label(row)}</strong>
                      <span className="stw-pm-meta">
                        <span className="stw-pm-squares" aria-hidden="true">
                          {row.entries.slice(0, MAX_SQUARES).map((e) => (
                            <i key={e.id} style={{ background: toneColors(entryTone(e.amounts)).fill }} />
                          ))}
                        </span>
                        {LOOKUP.foodsCal(row.entries.length, count(kcal))}
                      </span>
                    </span>
                    <svg className="stw-pm-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  {isOpen && (
                    <div className="stw-pm-body">
                      <ul className="stw-pm-foods">
                        {row.entries.map((e) => (
                          <li key={e.id} className="stw-pm-food">
                            <i
                              className="stw-pm-tile"
                              style={{ '--tone': toneColors(entryTone(e.amounts)).fill } as CSSProperties}
                              aria-hidden="true"
                            />
                            <span className="stw-lp-text">
                              <strong>{e.name}</strong>
                              <span>
                                {portionAmount(e.quantity, e.portion)}, {count(e.amounts.kcal)} {t.cal}
                              </span>
                            </span>
                            {canAddEntry(e) && (
                              <button
                                type="button"
                                className="stw-lp-plus"
                                disabled={busy !== null}
                                aria-label={LOOKUP.addNamed(e.name)}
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
                        className="stw-pm-copy"
                        disabled={busy !== null}
                        onClick={() => void copy(row)}
                      >
                        <span>{busy === `copy-${row.date}` ? h.copying : LOOKUP.copyAll(mealName)}</span>
                        <span className="stw-pm-copy-cal">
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