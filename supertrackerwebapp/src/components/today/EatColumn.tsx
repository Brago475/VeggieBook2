import { useState, type ReactNode } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import { saveComboFromMeal } from '@web/supertracker/api/food/combosApi'
import { copyMeal, MEALS, NO_AMOUNTS, type Day, type DayEntry, type Meal } from '@web/supertracker/api/food/foodLogApi'
import { DayRow } from '@web/supertracker/components/common/DayRow'
import { MealSheet } from '@web/supertracker/components/home/MealSheet'
import { NutritionFacts } from '@web/supertracker/components/home/NutritionFacts'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { addDays, longDate } from '@web/supertracker/utils/dates'
import { count } from '@web/supertracker/utils/format'
import { percent } from '@web/supertracker/utils/stages'
import { TODAY } from '../../strings/today'
import { JournalCard } from './JournalCard'
import '../../styles/today/eat.css'

// Eat column for a logged day: today's plan banner, Nutrition facts inline,
// a row per meal (opening the shared meal sheet) and the My Journal card.

type Props = {
  date: string
  plan: Plan
  day: Day | null
  error: string | null
  banner: ReactNode
  onRetry: () => void
  onChanged: () => void
  onAddFood: (meal: Meal) => void
  onEdit: (entry: DayEntry) => void
  onRemove: (id: number) => void
}

type Open = { kind: 'meal'; meal: Meal } | { kind: 'quick' } | null

export function EatColumn({ date, plan, day, error, banner, onRetry, onChanged, onAddFood, onEdit, onRemove }: Props) {
  const t = useStrings(ST_TRACKER)
  const [open, setOpen] = useState<Open>(null)
  const [copying, setCopying] = useState<Meal | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const totals = day?.totals ?? NO_AMOUNTS
  const entries = day?.entries ?? []
  const quick = entries.filter((e) => e.meal === null)
  const kcalOf = (list: DayEntry[]) => list.reduce((s, e) => s + e.amounts.kcal, 0)
  const logged = MEALS.filter((m) => entries.some((e) => e.meal === m)).length
  const dateText = longDate(date, t.locale)
  const close = () => setOpen(null)

  function show(next: Open) {
    setNotice(null)
    setOpen(next)
  }

  async function copy(meal: Meal) {
    setCopying(meal)
    setNotice(null)
    try {
      const res = await copyMeal(date, addDays(date, -1), meal)
      if (res.copied === 0) setNotice(t.nothingToCopy)
      onChanged()
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '')
    } finally {
      setCopying(null)
    }
  }

  function row(key: string, title: string, list: DayEntry[], next: Open) {
    const kcal = kcalOf(list)
    return (
      <DayRow
        key={key}
        title={title}
        sub={list.length > 0 ? list.map((e) => e.name).join(', ') : t.tapToAdd}
        pct={percent(kcal, plan.calories)}
        center={count(kcal)}
        ringLabel={`${count(kcal)} ${t.cal}`}
        onOpen={() => show(next)}
      />
    )
  }

  const editAndClose = (entry: DayEntry) => {
    close()
    onEdit(entry)
  }
  const openMeal = open?.kind === 'meal' ? open.meal : null

  return (
    <section className="stw-lane">
      {banner}

      {error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{error || t.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onRetry}>
            {t.retry}
          </button>
        </div>
      ) : (
        <>
          <div className="stw-facts">
            <NutritionFacts date={date} plan={plan} totals={totals} compact titleId="stw-facts-title" />
          </div>

          <div className="stw-sect">
            <p className="stw-lane-head">
              <span>{TODAY.meals}</span>
              <span className="stw-lane-note">
                {logged} {TODAY.of} {MEALS.length} {TODAY.logged}
              </span>
            </p>
            <ul className="st2h-rows">
              {MEALS.map((meal) => row(meal, t.meals[meal], entries.filter((e) => e.meal === meal), { kind: 'meal', meal }))}
              {quick.length > 0 && row('quick', t.quickAdded, quick, { kind: 'quick' })}
            </ul>
          </div>
        </>
      )}

      <JournalCard date={date} />

      {openMeal !== null && (
        <MealSheet
          title={t.meals[openMeal]}
          sub={dateText}
          entries={entries.filter((e) => e.meal === openMeal)}
          notice={notice}
          onClose={close}
          onAdd={() => {
            close()
            onAddFood(openMeal)
          }}
          onCopy={() => void copy(openMeal)}
          copying={copying === openMeal}
          onSaveCombo={async (name) => {
            await saveComboFromMeal(date, openMeal, name)
          }}
          onRemove={onRemove}
          onEdit={editAndClose}
        />
      )}

      {open?.kind === 'quick' && (
        <MealSheet
          title={t.quickAdded}
          sub={dateText}
          entries={quick}
          onClose={close}
          onRemove={onRemove}
          onEdit={editAndClose}
        />
      )}
    </section>
  )
}