import { useCallback, useEffect, useState } from 'react'
import { getJournalDay, type JournalEntry } from '../../api/journal/journalApi'

// The journal note for one day, used by the My Journal row on Today.

export function useJournalDay(date: string) {
  const [entry, setEntry] = useState<JournalEntry | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    getJournalDay(date)
      .then((res) => {
        if (live) setEntry(res.entry)
      })
      .catch(() => {
        if (live) setEntry(null)
      })
    return () => {
      live = false
    }
  }, [date, tick])

  const reload = useCallback(() => setTick((n) => n + 1), [])

  return { entry, reload }
}