import { useState, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityDay } from '../../api/activity/activityApi'
import { saveComboFromMeal } from '../../api/food/combosApi'
import { copyMeal, MEALS, NO_AMOUNTS, type Day, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { useJournalDay } from '../../hooks/journal/useJournalDay'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_JOURNAL } from '../../strings/journal/journal'
import { ST_LABEL } from '../../strings/home/label'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, longDate } from '../../utils/dates'
import { count } from '../../utils/format'
import { percent, stage } from '../../utils/stages'
import { ActivitySection } from '../activity/ActivitySection'
import { JournalSection } from '../journal/JournalSection'
import { BottomSheet } from '../common/BottomSheet'
import { DayNav } from '../common/DayNav'
import { DayRow } from '../common/DayRow'
import { CalorieCard } from './CalorieCard'
import { MealSheet } from './MealSheet'
import { TodayLabel } from './TodayLabel'
import { WeighInReminder } from './WeighInReminder'
import '../../styles/home/home.css'

// One day: the weigh-in reminder when due, today's plan banner, the
// calorie card, the Today so far row, a row per meal, and the Activity and
// My Journal rows. Each row opens its details.

type Props = {
  date: string
  plan: Plan
  day: Day | null
  error: string | null
  activity: ActivityDay | null
  activityError: string | null
  weighInDue: boolean
  planBanner?: ReactNode
  onDateChange: (date: string) => void
  onRetry: () => void
  onChanged: () => void
  onAddFood: (meal: Meal) => void
  onQuickVegetables: () => void
  onRemove: (id: number) => void
  onEdit: (entry: DayEntry) => void
  onActivityRetry: () => void
  onAddActivity: () => void
  onRemoveActivity: (id: number) => void
  onEditActivity: (id: number, minutes: number) => Promise<void>
  onWeighIn: () => void
}

type Open =
  | { kind: 'label' }
  | { kind: 'meal'; meal: Meal }
  | { kind: 'quick' }
  | { kind: 'activity' }
  | { kind: 'journal' }
  | null

const NOTE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h14v16H5z" />
    <path d="M8 9h8M8 13h8M8 17h5" />
  </svg>
)

export function Today({
  date,
  plan,
  day,
  error,
  activity,
  activityError,
  weighInDue,
  planBanner,
  onDateChange,
  onRetry,
  onChanged,
  onAddFood,
  onRemove,
  onEdit,
  onActivityRetry,
  onAddActivity,
  onRemoveActivity,
  onEditActivity,
  onWeighIn,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const a = useStrings(ST_ACTIVITY)
  const j = useStrings(ST_JOURNAL)
  const l = useStrings(ST_LABEL)
  const journal = useJournalDay(date)
  const [open, setOpen] = useState<Open>(null)
  const [copying, setCopying] = useState<Meal | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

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

  function show(next: Open) {
    setNotice(null)
    setOpen(next)
  }

  const close = () => setOpen(null)
  const dateText = longDate(date, t.locale)
  const totals = day?.totals ?? NO_AMOUNTS
  const entries = day?.entries ?? []
  const quick = entries.filter((e) => e.meal === null)
  const kcalOf = (list: DayEntry[]) => list.reduce((s, e) => s + e.amounts.kcal, 0)
  const mealsWithFood = MEALS.filter((m) => entries.some((e) => e.meal === m)).length

  const goal = plan.calories
  const eaten = totals.kcal
  const kcalLeft = goal - eaten
  const soFarPct = percent(eaten, goal)

  function mealRow(key: string, title: string, list: DayEntry[], next: Open) {
    const kcal = kcalOf(list)
    return (
      <DayRow
        key={key}
        title={title}
        sub={list.length > 0 ? list.map((e) => e.name).join(', ') : t.tapToAdd}
        pct={percent(kcal, goal)}
        center={count(kcal)}
        ringLabel={`${count(kcal)} ${t.cal}`}
        onOpen={() => show(next)}
      />
    )
  }

  const week = activity?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const weekGoal = week?.goal ?? 150
  const dayEntries = activity?.entries ?? []
  const dayMinutes = dayEntries.reduce((s, e) => s + e.minutes, 0)
  const activityTitle = dayEntries.length > 0 ? dayEntries.map((e) => e.name).join(', ') : t.noActivity
  const activitySub =
    activityError !== null
      ? a.loadFailed
      : counted >= weekGoal
        ? `${count(counted)} ${t.minWeek}, ${t.weekMet}`
        : `${count(counted)} ${t.minWeek}, ${count(weekGoal - counted)} ${t.toGoMin}`

  const note = journal.entry
  const journalSub = note
    ? note.note !== ''
      ? note.note
      : note.tags.map((tag) => j.tags[tag]).join(', ')
    : t.journalEmpty

  const openMeal = open?.kind === 'meal' ? open.meal : null
  const editAndClose = (entry: DayEntry) => {
    close()
    onEdit(entry)
  }

  return (
    <div className="st2-today st2h-today">
      <DayNav
        date={date}
        onChange={(d) => {
          setNotice(null)
          setOpen(null)
          onDateChange(d)
        }}
      />

      {weighInDue && <WeighInReminder onWeighIn={onWeighIn} />}
      {planBanner}

      {error !== null ? (
        <section className="st2-panel">
          <p className="st2-error">{error || t.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onRetry}>
            {t.retry}
          </button>
        </section>
      ) : (
        <>
          <CalorieCard plan={plan} totals={totals} />

          <ul className="st2h-rows">
            <DayRow
              title={l.title}
              sub={`${count(eaten)} ${t.eaten}, ${count(Math.abs(kcalLeft))} ${kcalLeft >= 0 ? t.leftWord : t.overWord}`}
              pct={soFarPct}
              stage={stage(eaten, goal)}
              center={`${soFarPct}%`}
              ringLabel={`${soFarPct}%`}
              onOpen={() => show({ kind: 'label' })}
            />
          </ul>

          <h2 className="st2h-section">{t.mealsLabel}</h2>
          <ul className="st2h-rows">
            {MEALS.map((meal) =>
              mealRow(meal, t.meals[meal], entries.filter((e) => e.meal === meal), { kind: 'meal', meal }),
            )}
            {quick.length > 0 && mealRow('quick', t.quickAdded, quick, { kind: 'quick' })}
          </ul>

          <h2 className="st2h-section">{t.activityLabel}</h2>
          <ul className="st2h-rows">
            <DayRow
              title={activityTitle}
              sub={activitySub}
              pct={percent(counted, weekGoal)}
              stage={stage(counted, weekGoal, Infinity)}
              center={`${count(dayMinutes)}m`}
              ringLabel={`${count(counted)} ${t.minWeek}`}
              icon="add"
              onOpen={() => show({ kind: 'activity' })}
            />
          </ul>

          <h2 className="st2h-section">{t.journalLabel}</h2>
          <ul className="st2h-rows">
            <DayRow
              title={t.journalLabel}
              sub={journalSub}
              pct={note ? 100 : 0}
              center={NOTE_ICON}
              ringLabel={note ? t.journalDone : t.journalEmpty}
              icon={note ? 'go' : 'add'}
              onOpen={() => show({ kind: 'journal' })}
            />
          </ul>
        </>
      )}

      {open?.kind === 'label' && (
        <TodayLabel
          date={date}
          plan={plan}
          totals={totals}
          foods={entries.length}
          meals={mealsWithFood}
          onClose={close}
        />
      )}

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

      {open?.kind === 'activity' && (
        <BottomSheet title={t.activityLabel} sub={dateText} closeLabel={t.close} onClose={close}>
          <ActivitySection
            day={activity}
            error={activityError}
            onRetry={onActivityRetry}
            onAdd={() => {
              close()
              onAddActivity()
            }}
            onRemove={onRemoveActivity}
            onEdit={onEditActivity}
          />
        </BottomSheet>
      )}

      {open?.kind === 'journal' && (
        <BottomSheet
          title={t.journalLabel}
          sub={dateText}
          closeLabel={t.close}
          onClose={() => {
            close()
            journal.reload()
          }}
        >
          <JournalSection date={date} />
        </BottomSheet>
      )}
    </div>
  )
}