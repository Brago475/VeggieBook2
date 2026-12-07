import { useCallback, useEffect, useState } from 'react'
import {
  addMyActivity,
  getMyActivities,
  orderMyActivities,
  removeMyActivity,
  type Activity,
} from '../../api/activity/activityApi'

// The account's activity list: the fixed starters first, then its own
// activities in their chosen order. Only own activities move or are
// removed. Changes show at once and are then saved; a failed save reloads
// the list.

export function useMyActivities() {
  const [list, setList] = useState<Activity[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      setList(await getMyActivities())
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const add = useCallback(
    async (activity: Activity) => {
      await addMyActivity(activity.id)
      await load()
    },
    [load],
  )

  // index counts own activities only.
  const move = useCallback(
    async (index: number, step: -1 | 1) => {
      if (list === null) return
      const fixed = list.filter((a) => a.fixed)
      const own = list.filter((a) => !a.fixed)
      const to = index + step
      if (to < 0 || to >= own.length) return
      const [item] = own.splice(index, 1)
      own.splice(to, 0, item)
      setList([...fixed, ...own])
      try {
        await orderMyActivities(own.map((a) => a.id))
      } catch {
        await load()
      }
    },
    [list, load],
  )

  const remove = useCallback(
    async (id: number) => {
      if (list?.find((a) => a.id === id)?.fixed) return
      setList((prev) => (prev === null ? prev : prev.filter((a) => a.id !== id)))
      try {
        await removeMyActivity(id)
      } catch {
        await load()
      }
    },
    [list, load],
  )

  return { list, error, reload: load, add, move, remove }
}