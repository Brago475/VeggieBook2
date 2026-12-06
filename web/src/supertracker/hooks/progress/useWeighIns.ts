import { useCallback, useEffect, useState } from 'react'
import { addWeighIn, deleteWeighIn, editWeighIn, getWeighIns, type WeighIns } from '../../api/progress/weighInApi'
import { todayKey } from '../../utils/dates'

// This week's weigh-in and the history, reloaded after every change.

export function useWeighIns() {
  const [data, setData] = useState<WeighIns | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      setData(await getWeighIns(todayKey()))
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const save = useCallback(
    async (weightKg: number) => {
      await addWeighIn(todayKey(), weightKg)
      await load()
    },
    [load],
  )

  const edit = useCallback(
    async (id: number, weightKg: number) => {
      await editWeighIn(id, weightKg)
      await load()
    },
    [load],
  )

  const remove = useCallback(
    async (id: number) => {
      await deleteWeighIn(id)
      await load()
    },
    [load],
  )

  return { data, error, reload: load, save, edit, remove }
}