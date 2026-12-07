import { useEffect, useState } from 'react'

// True while the window is wider than the phone layout (900px).

const WIDE = '(min-width: 901px)'

export function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)

  useEffect(() => {
    const media = window.matchMedia(WIDE)
    const onChange = (e: MediaQueryListEvent) => setWide(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return wide
}