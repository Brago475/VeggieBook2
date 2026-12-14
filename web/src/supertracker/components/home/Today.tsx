import { useState, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityDay, ActivityEntry } from '../../api/activity/activityApi'
import { saveComboFromMeal } from '../../api/food/combosApi'
import { copyMeal, MEALS, NO_AMOUNTS, type Day, type DayEntry, type Meal } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { useJournalDay } from '../../hooks/journal/useJournalDay'
import { ST_LABEL } from '../../strings/home/label'
import { ST_PLAN_DAY } from '../../strings/plan/planDay'
import { ST_TRACKER } from '../../strings/common/tracker'
import { addDays, longDate, todayKey } from '../../utils/dates'
import { count } from '../../utils/format'
import { percent, stage } from '../../utils/stages'
import { JournalSection } from '../journal/JournalSection'
import { BottomSheet } from '../common/BottomSheet'
import { DayNav } from '../common/DayNav'
import { DayRow } from '../common/DayRow'
import { CalorieCard } from './CalorieCard'
import { MealSheet } from './MealSheet'
import { MyDay } from './MyDay'
import { TodayLabel } from './TodayLabel'
import { WeekRings } from './WeekRings'
import { WeighInReminder } from './WeighInReminder'
import '../../styles/home/home.css'

// One day on the Home Page, the same layout for past days, today and plan
// days: the day bar and week rings, the weigh-in reminder when due,
// today's plan banner, the calorie card, the so far row, a row per meal,
// then My day (the Activity and My Journal tiles and the day's activities,
// with Start only when the page is on today). A plan day (planning) uses
// plan words, leaves out Copy meal and Save as combo, shows today's
// activities in My day, and adds planFooter (Copy this plan) at the end.

type Props = {
  date: string
  plan: Plan
  day: Day | null
  error: string | null
  activity: ActivityDay | null
  activityError: string | null
  weighInDue: boolean
  planning?: boolean
  planBanner?: ReactNode
  planFooter?: ReactNode
  onDateChange: (date: string) => void
  onRetry: () => void
  onChanged: () => void
  onAddFood: (meal: Meal) => void
  onQuickVegetables: () => void
  onRemove: (id: number) => void
  onEdit: (entry: DayEntry) => void
  onOpenActivity: () => void
  onStartActivity?: (entry: ActivityEntry) => void
  onFinishActivity: (entry: ActivityEntry) => void
  onWeighIn: () => void
}

type Open = { kind: 'label' } | { kind: 'meal'; meal: Meal } | { kind: 'quick' } | { kind: 'journal' } | null

export function Today({
  date,
  plan,
  day,
  error,
  activity,
  activityError,
  weighInDue,
  planning = false,
  planBanner,
  planFooter,
  onDateChange,
  onRetry,
  onChanged,
  onAddFood,
  onRemove,
  onEdit,
  onOpenActivity,
  onStartActivity,
  onFinishActivity,
  onWeighIn,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const l = useStrings(ST_LABEL)
  const pd = useStrings(ST_PLAN_DAY)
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

  function changeDay(next: string) {
    setNotice(null)
    setOpen(null)
    onDateChange(next)
  }

  const close = () => setOpen(null)
  const today = todayKey()
  const isToday = !planning && date === today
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
  const eatenWord = planning ? pd.planned : t.eaten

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

  const openMeal = open?.kind === 'meal' ? open.meal : null
  const editAndClose = (entry: DayEntry) => {
    close()
    onEdit(entry)
  }

  return (
    <div className="st2-today st2h-today">
      <DayNav date={date} onChange={changeDay} />
      <WeekRings date={date} goal={goal} dayKcal={eaten} onChange={changeDay} />

      {weighInDue && !planning && <WeighInReminder onWeighIn={onWeighIn} />}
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
          <CalorieCard
            plan={plan}
            totals={totals}
            leftLabel={planning ? pd.leftInPlan : undefined}
            eatenLabel={planning ? pd.planned : undefined}
          />

          <ul className="st2h-rows">
            <DayRow
              title={planning ? pd.soFar : l.title}
              sub={`${count(eaten)} ${eatenWord}, ${count(Math.abs(kcalLeft))} ${kcalLeft >= 0 ? t.leftWord : t.overWord}`}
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

          <MyDay
            date={planning ? today : date}
            today={today}
            activity={activity}
            activityError={activityError}
            journal={journal.entry}
            onOpenActivity={onOpenActivity}
            onOpenJournal={() => show({ kind: 'journal' })}
            onStart={isToday ? onStartActivity : undefined}
            onFinish={onFinishActivity}
          />

          {planFooter}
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
          onCopy={planning ? undefined : () => void copy(openMeal)}
          copying={copying === openMeal}
          onSaveCombo={
            planning
              ? undefined
              : async (name) => {
                  await saveComboFromMeal(date, openMeal, name)
                }
          }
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