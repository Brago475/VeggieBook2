import { useCallback, useEffect, useState } from 'react'
import { deletePlanEntry, getPlan, hidePlan, logPlan, type PlanDay, type PlanMealKey } from '../../api/plan/planApi'

// One plan day, reloaded after every change. A null date loads nothing.

export function usePlanDay(date: string | null) {
  const [day, setDay] = useState<PlanDay | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (date === null) {
      setDay(null)
      return
    }
    try {
      setError(null)
      setDay(await getPlan(date))
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [date])

  useEffect(() => {
    void load()
  }, [load])

  const remove = useCallback(
    async (id: number) => {
      await deletePlanEntry(id)
      await load()
    },
    [load],
  )

  const log = useCallback(
    async (meal: PlanMealKey | null) => {
      if (date === null) return
      await logPlan(date, meal)
      await load()
    },
    [date, load],
  )

  const hide = useCallback(async () => {
    if (date === null) return
    await hidePlan(date)
    await load()
  }, [date, load])

  return { day, error, reload: load, remove, log, hide }
}