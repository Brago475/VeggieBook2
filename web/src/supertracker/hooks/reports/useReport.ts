import { useCallback, useEffect, useState } from 'react'
import { getReport, type Report } from '../../api/reports/reportsApi'

// One report for a range, reloaded when the range changes.

export function useReport(from: string, to: string) {
  const [data, setData] = useState<Report | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setData(null)
    setError(null)
    try {
      setData(await getReport(from, to))
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    }
  }, [from, to])

  useEffect(() => {
    void load()
  }, [load])

  return { data, error, reload: load }
}