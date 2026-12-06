import { useCallback, useEffect, useState } from 'react'
import { addGoal, completeGoal, getGoals, removeGoal, setGoalDay, type Goals, type NewGoal } from '../../api/goals/goalsApi'
import { todayKey } from '../../utils/dates'

// The account's goals for this week, reloaded after every change.

export function useGoals() {
  const [data, setData] = useState<Goals | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      setData(await getGoals(todayKey()))
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const add = useCallback(
    async (input: NewGoal) => {
      await addGoal(input)
      await load()
    },
    [load],
  )

  const setDay = useCallback(
    async (id: number, date: string, done: boolean) => {
      await setGoalDay(id, date, done)
      await load()
    },
    [load],
  )

  const complete = useCallback(
    async (id: number) => {
      await completeGoal(id)
      await load()
    },
    [load],
  )

  const remove = useCallback(
    async (id: number) => {
      await removeGoal(id)
      await load()
    },
    [load],
  )

  return { data, error, reload: load, add, setDay, complete, remove }
}