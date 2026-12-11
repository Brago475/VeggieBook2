import { useState } from 'react'
import { LOG_TARGET, PLAN_TARGET } from '../../api/food/foodTarget'
import { todayKey } from '../../utils/dates'
import { useActivityDay } from '../activity/useActivityDay'
import { usePlanDay } from '../plan/usePlanDay'
import { useDay } from './useDay'

// The chosen day and everything Home shows for it. Days after today are
// plans: food goes to the plan (PLAN_TARGET) instead of the log. Activity
// always loads for the chosen day. Shared by the app and the website so both
// read the same data.

export function useToday() {
  const [date, setDate] = useState(() => todayKey())
  const today = todayKey()
  const planning = date > today

  const day = useDay(planning ? today : date)
  const activity = useActivityDay(date)
  const planDay = usePlanDay(planning ? date : null)
  const todayPlan = usePlanDay(today)

  const totals = planning ? (planDay.day?.totals ?? null) : (day.day?.totals ?? null)
  const target = planning ? PLAN_TARGET : LOG_TARGET

  function reloadFood() {
    if (planning) void planDay.reload()
    else void day.reload()
  }

  return { date, setDate, today, planning, target, day, activity, planDay, todayPlan, totals, reloadFood }
}

export type TodayData = ReturnType<typeof useToday>