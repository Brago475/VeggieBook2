import { useEffect, useState } from 'react'

// The current time in milliseconds, updated every second while on is true.
// Used for the in-progress timer.

export function useNow(on: boolean): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!on) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [on])

  return now
}