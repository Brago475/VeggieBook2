import { useCallback, useEffect, useState } from 'react'
import { getJournalDay, type JournalEntry } from '../../api/journal/journalApi'

// The journal note for one day, used by the My Journal tile on Today. Days
// already loaded show at once while the fresh copy loads.

const cache = new Map<string, JournalEntry | null>()

export function useJournalDay(date: string) {
  const [entry, setEntry] = useState<JournalEntry | null>(() => cache.get(date) ?? null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    setEntry(cache.get(date) ?? null)
    getJournalDay(date)
      .then((res) => {
        cache.set(date, res.entry)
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