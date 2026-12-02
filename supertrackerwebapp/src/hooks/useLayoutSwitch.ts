import { useEffect, useState } from 'react'

// Reports a switch between the website and phone layouts (900px) for as
// long as its motion plays, so the frame can animate it. Nothing is
// reported on first load or when reduced motion is on.

export type LayoutSwitch = 'none' | 'to-phone' | 'to-web'

const NARROW = '(max-width: 900px)'
const REDUCED = '(prefers-reduced-motion: reduce)'
const SWITCH_MS = 750

export function useLayoutSwitch(): LayoutSwitch {
  const [phase, setPhase] = useState<LayoutSwitch>('none')

  useEffect(() => {
    const narrow = window.matchMedia(NARROW)
    const reduced = window.matchMedia(REDUCED)
    let timer: number | undefined

    function onChange(e: MediaQueryListEvent) {
      if (reduced.matches) return
      window.clearTimeout(timer)
      setPhase(e.matches ? 'to-phone' : 'to-web')
      timer = window.setTimeout(() => setPhase('none'), SWITCH_MS)
    }

    narrow.addEventListener('change', onChange)
    return () => {
      narrow.removeEventListener('change', onChange)
      window.clearTimeout(timer)
    }
  }, [])

  return phase
}