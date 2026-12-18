import { useEffect, useRef, useState } from 'react'
import type { FoodPortion } from '@web/supertracker/api/food/foodLogApi'
import { count } from '@web/supertracker/utils/format'

// Portion drop down: every portion of the food with its calories. Closes on
// a pick, a click outside or Esc (Esc does not close the pop-up then).

type Props = {
  portions: FoodPortion[]
  value: FoodPortion
  kcalPer100g: number
  calWord: string
  label: string
  onChange: (id: number) => void
}

export function PortionPicker({ portions, value, kcalPer100g, calWord, label, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  return (
    <div ref={ref} className="stw-pop-pick">
      <button
        type="button"
        className={open ? 'stw-pop-pick-btn is-open' : 'stw-pop-pick-btn'}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${value.description}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{value.description}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="stw-pop-pick-list" role="listbox" aria-label={label}>
          {portions.map((p) => (
            <li key={p.id} role="option" aria-selected={p.id === value.id}>
              <button
                type="button"
                className={p.id === value.id ? 'is-on' : undefined}
                onClick={() => {
                  onChange(p.id)
                  setOpen(false)
                }}
              >
                <span>{p.description}</span>
                <span className="stw-pop-pick-cal">
                  {count((kcalPer100g * p.grams) / 100)} {calWord}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}