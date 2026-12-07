import { useEffect, useRef, useState } from 'react'
import type { Intensity } from '../../api/activity/activityApi'

// Which one? dropdown: the exact kind of an activity type, each with its
// level. The list floats over the form, so nothing below it moves. With one
// kind it shows as a plain field.

export type VariantOption = {
  id: number
  label: string
  level: string
  intensity: Intensity
}

type Props = {
  label: string
  options: VariantOption[]
  value: number
  onChange: (id: number) => void
}

export function VariantPicker({ label, options, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = options.find((o) => o.id === value) ?? options[0]
  const canOpen = options.length > 1

  useEffect(() => {
    if (!open) return
    function away(e: MouseEvent) {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div className="st2l-pick" ref={box}>
      <button
        type="button"
        className={`st2l-pick-btn${open ? ' is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        disabled={!canOpen}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="st2l-pick-text">{current?.label}</span>
        {current && <span className={`st2l-tag is-${current.intensity}`}>{current.level}</span>}
        {canOpen && (
          <svg className="st2l-pick-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        )}
      </button>

      {open && (
        <ul className="st2l-pick-list" role="listbox" aria-label={label}>
          {options.map((o) => (
            <li key={o.id} role="option" aria-selected={o.id === value}>
              <button
                type="button"
                className={`st2l-pick-opt${o.id === value ? ' is-on' : ''}`}
                onClick={() => {
                  onChange(o.id)
                  setOpen(false)
                }}
              >
                <span className="st2l-pick-check" aria-hidden="true">
                  {o.id === value && (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  )}
                </span>
                <span className="st2l-pick-text">{o.label}</span>
                <span className={`st2l-tag is-${o.intensity}`}>{o.level}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}