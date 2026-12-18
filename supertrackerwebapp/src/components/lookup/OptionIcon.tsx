import type { ReactNode } from 'react'
import type { LookupOption } from '@web/supertracker/components/lookup/LookupOptions'

// Line icons for Look up's options, matching the app's option buttons.

const PATHS: Record<LookupOption, ReactNode> = {
  recipes: <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />,
  past: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  favorites: <path d="m12 4 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />,
  mine: <path d="M12 5v14M5 12h14" />,
  combos: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M4 10h16" />
    </>
  ),
  compare: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
}

export function OptionIcon({ option }: { option: LookupOption }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[option]}
    </svg>
  )
}