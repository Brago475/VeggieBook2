import { useEffect, useRef } from 'react'

// Esc closes the open pop-up. Keeps the latest handler without adding and
// removing the listener on every render.

export function usePopEscape(onClose: () => void) {
  const handler = useRef(onClose)

  useEffect(() => {
    handler.current = onClose
  })

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handler.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}