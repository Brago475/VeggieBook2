import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Amounts } from '../../api/food/foodLogApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { NutritionFacts } from './NutritionFacts'
import '../../../styles/dialog.css'
import '../../styles/home/label.css'

// The day's nutrition facts as a pop-up (Today so far on the app).

type Props = {
  date: string
  plan: Plan
  totals: Amounts
  foods: number
  meals: number
  onClose: () => void
}

export function TodayLabel({ date, plan, totals, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return createPortal(
    <div className="dialog-overlay st2n-overlay" onClick={onClose}>
      <div
        className="dialog st2n"
        role="dialog"
        aria-modal="true"
        aria-labelledby="st2n-title"
        onClick={(e) => e.stopPropagation()}
      >
        <NutritionFacts date={date} plan={plan} totals={totals} onClose={onClose} closeRef={closeRef} />
      </div>
    </div>,
    document.body,
  )
}