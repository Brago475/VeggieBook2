import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import '../../../styles/dialog.css'

// A sheet that slides up from the bottom on phones and shows as a centered
// card on the website. Closes on Escape, the close button or the backdrop.

type Props = {
  title: string
  sub?: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

export function BottomSheet({ title, sub, closeLabel, onClose, children }: Props) {
  const id = useId()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return createPortal(
    <div
      className="dialog-overlay st2h-sheet-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="st2h-sheet" role="dialog" aria-modal="true" aria-labelledby={id}>
        <div className="st2h-sheet-top">
          <span className="st2h-grip" aria-hidden="true" />
          <div className="st2h-sheet-head">
            <div className="st2h-sheet-names">
              <h2 id={id} className="st2h-sheet-title">
                {title}
              </h2>
              {sub && <span className="st2h-sheet-sub">{sub}</span>}
            </div>
            <button type="button" className="st2h-sheet-close" aria-label={closeLabel} onClick={onClose}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
        <div className="st2h-sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}