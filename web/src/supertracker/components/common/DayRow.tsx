import type { ReactNode } from 'react'
import type { Stage } from '../../utils/stages'

// One row on Today: a progress ring beside a card with a title, a short
// line and a round green button. Tapping the card opens its details.

const CIRC = 131.95

type Props = {
  title: string
  sub: string
  pct: number
  stage?: Stage
  center?: ReactNode
  ringLabel: string
  icon?: 'go' | 'add'
  onOpen: () => void
}

export function DayRow({ title, sub, pct, stage = 'near', center, ringLabel, icon = 'go', onOpen }: Props) {
  const dash = (Math.max(0, Math.min(100, pct)) / 100) * CIRC

  return (
    <li className="st2h-row">
      <span className="st2h-ring" data-stage={stage} aria-hidden="true">
        <svg width="50" height="50" viewBox="0 0 50 50">
          <circle className="st2h-ring-track" cx="25" cy="25" r="21" />
          {dash > 0 && (
            <circle
              className="st2h-ring-fill"
              cx="25"
              cy="25"
              r="21"
              strokeDasharray={`${dash} ${CIRC}`}
              transform="rotate(-90 25 25)"
            />
          )}
        </svg>
        <span className="st2h-ring-text">{center}</span>
      </span>
      <button type="button" className="st2h-row-btn" onClick={onOpen}>
        <span className="st2h-row-text">
          <strong className="st2h-row-title">{title}</strong>
          <span className="st2h-row-sub">{sub}</span>
          <span className="visually-hidden">{ringLabel}</span>
        </span>
        <span className="st2h-row-go" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d={icon === 'add' ? 'M12 5v14M5 12h14' : 'M9 6l6 6-6 6'} />
          </svg>
        </span>
      </button>
    </li>
  )
}