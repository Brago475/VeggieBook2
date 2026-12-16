import type { ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'

// Look up's option buttons. Each opens its own screen.

export type LookupOption = 'recipes' | 'past' | 'favorites' | 'mine' | 'combos' | 'compare'

const ORDER: LookupOption[] = ['recipes', 'past', 'favorites', 'mine', 'combos', 'compare']

const ICONS: Record<LookupOption, ReactNode> = {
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

type Props = {
  hidden?: LookupOption[]
  onOpen: (option: LookupOption) => void
}

export function LookupOptions({ hidden = [], onOpen }: Props) {
  const h = useStrings(ST_LOOKUP_HOME)

  return (
    <ul className="st2lu-opts">
      {ORDER.filter((o) => !hidden.includes(o)).map((o) => (
        <li key={o}>
          <button type="button" className="st2lu-opt" onClick={() => onOpen(o)}>
            <span className="st2lu-opt-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {ICONS[o]}
              </svg>
            </span>
            <span className="st2lu-opt-name">{h.options[o]}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}