import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStrings } from '../../../i18n/useStrings'
import { MEALS, type Meal } from '../../api/food/foodLogApi'
import { useDismiss } from '../../hooks/shell/useDismiss'
import { useShellSlot } from '../../hooks/shell/useShellBar'
import { ST_TRACKER } from '../../strings/common/tracker'

// Look up's search field and meal button, placed in the app frame's top
// bar. The meal button opens a menu of the four meals.

type Props = {
  query: string
  onQuery: (query: string) => void
  meal: Meal
  onMeal: (meal: Meal) => void
}

export function LookupBar({ query, onQuery, meal, onMeal }: Props) {
  const t = useStrings(ST_TRACKER)
  const slot = useShellSlot()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  if (!slot) return null

  return createPortal(
    <div className="st2lu-bar" ref={ref}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2" />
      </svg>
      <input
        className="st2lu-input"
        type="search"
        autoComplete="off"
        placeholder={t.searchLabel}
        aria-label={t.searchLabel}
        value={query}
        onChange={(e) => onQuery(e.target.value)}
      />
      <button
        type="button"
        className="st2lu-meal"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {t.meals[meal]}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>

      {open && (
        <div className="st2lu-menu" role="menu" aria-label={t.meal}>
          {MEALS.map((m) => (
            <button
              key={m}
              type="button"
              role="menuitemradio"
              aria-checked={m === meal}
              className={m === meal ? 'st2lu-menu-item is-on' : 'st2lu-menu-item'}
              onClick={() => {
                onMeal(m)
                close()
              }}
            >
              <span>{t.meals[m]}</span>
              {m === meal && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>,
    slot,
  )
}