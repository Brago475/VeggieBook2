import { useCallback, useEffect, useState } from 'react'
import {
  addMyActivity,
  getMyActivities,
  orderMyActivities,
  removeMyActivity,
  type Activity,
} from '../../api/activity/activityApi'

// The account's own activity list, in its chosen order. Moves and removals
// show at once and are then saved; a failed save reloads the list.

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

  const move = useCallback(
    async (index: number, step: -1 | 1) => {
      if (list === null) return
      const to = index + step
      if (to < 0 || to >= list.length) return
      const next = list.slice()
      const [item] = next.splice(index, 1)
      next.splice(to, 0, item)
      setList(next)
      try {
        await orderMyActivities(next.map((a) => a.id))
      } catch {
        await load()
      }
    },
    [list, load],
  )

  const remove = useCallback(
    async (id: number) => {
      setList((prev) => (prev === null ? prev : prev.filter((a) => a.id !== id)))
      try {
        await removeMyActivity(id)
      } catch {
        await load()
      }
    },
    [load],
  )

  return { list, error, reload: load, add, move, remove }
}