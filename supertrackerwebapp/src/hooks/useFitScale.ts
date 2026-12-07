import { useLayoutEffect, useState } from 'react'

// Scale for the desktop Today page. The page is laid out at the mockup's
// size; on larger screens it scales up evenly to fill the width or the
// height, whichever runs out first. Never below 1.

const BASE_WIDTH = 1340
const BASE_HEIGHT = 984
const MAX_SCALE = 1.6

export function useFitScale() {
  const [el, setEl] = useState<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    if (!el) return
    const update = () => {
      const fit = Math.min(el.clientWidth / BASE_WIDTH, (window.innerHeight - 16) / BASE_HEIGHT)
      setScale(Math.round(Math.min(MAX_SCALE, Math.max(1, fit)) * 100) / 100)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [el])

  return { ref: setEl, scale }
}