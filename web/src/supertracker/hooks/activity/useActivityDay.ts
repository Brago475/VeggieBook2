import { useCallback, useEffect, useState } from 'react'
import { deleteActivity, editActivity, getActivityDay, type ActivityDay } from '../../api/activity/activityApi'

// One day's activities and its week, reloaded after every change.

export function useActivityDay(date: string) {
  const [day, setDay] = useState<ActivityDay | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      setDay(await getActivityDay(date))
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [date])

  useEffect(() => {
    void load()
  }, [load])

  const remove = useCallback(
    async (id: number) => {
      await deleteActivity(id)
      await load()
    },
    [load],
  )

  const edit = useCallback(
    async (id: number, minutes: number) => {
      await editActivity(id, minutes)
      await load()
    },
    [load],
  )

  return { day, error, reload: load, remove, edit }
}