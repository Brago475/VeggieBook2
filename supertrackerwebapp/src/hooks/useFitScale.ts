import { useLayoutEffect, useState } from 'react'

// Scale for the desktop Today page. The page is laid out at a base size;
// on larger screens it scales up evenly to fill the width or the height
// left below anything above it (such as the preview notice), whichever runs
// out first. Never below 1.

const BASE_WIDTH = 1420
const BASE_HEIGHT = 1030
const MAX_SCALE = 1.45
const BOTTOM_GAP = 16

export function useFitScale() {
  const [el, setEl] = useState<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    if (!el) return
    const update = () => {
      const top = el.getBoundingClientRect().top + window.scrollY
      const height = window.innerHeight - top - BOTTOM_GAP
      const fit = Math.min(el.clientWidth / BASE_WIDTH, height / BASE_HEIGHT)
      setScale(Math.round(Math.min(MAX_SCALE, Math.max(1, fit)) * 100) / 100)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    observer.observe(document.body)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [el])

  return { ref: setEl, scale }
}