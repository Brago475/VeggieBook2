import { useLayoutEffect, useState } from 'react'

// Scale that fits a fixed-size drawing inside its box, updated when the box
// changes size.

export function useStageFit(width: number, height: number, min = 0.6, max = 1.6) {
  const [el, setEl] = useState<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    if (!el) return
    const update = () => {
      const fit = Math.min(el.clientWidth / width, el.clientHeight / height)
      setScale(Math.round(Math.min(max, Math.max(min, fit)) * 100) / 100)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [el, width, height, min, max])

  return { ref: setEl, scale }
}