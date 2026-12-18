import { useEffect, useState, type ReactNode } from 'react'

// On the phone layout, the open pop-up as a bottom sheet over a dimmed page.
// Tapping the dimmed page closes it. The page behind does not scroll while
// it is open. The last pop-up stays a moment after closing so it can slide
// down.

const LEAVE_MS = 260

type Props = {
  pop: ReactNode
  onClose: () => void
}

export function PhoneSheet({ pop, onClose }: Props) {
  const [last, setLast] = useState<ReactNode>(null)
  const open = pop !== null

  useEffect(() => {
    if (pop !== null) {
      setLast(pop)
      return
    }
    const timer = window.setTimeout(() => setLast(null), LEAVE_MS)
    return () => window.clearTimeout(timer)
  }, [pop])

  useEffect(() => {
    if (!open) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = before
    }
  }, [open])

  const shown = pop ?? last
  if (shown === null) return null

  return (
    <div className={open ? 'stw-sheet-layer' : 'stw-sheet-layer is-leaving'}>
      <div className="stw-sheet-dim" aria-hidden="true" onClick={onClose} />
      <div className="stw-sheet">
        <span className="stw-sheet-handle" aria-hidden="true" />
        {shown}
      </div>
    </div>
  )
}