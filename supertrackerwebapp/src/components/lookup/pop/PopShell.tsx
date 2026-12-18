import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { LookupOption } from '@web/supertracker/components/lookup/LookupOptions'
import { usePopEscape } from '../../../hooks/usePopEscape'
import { LOOKUP } from '../../../strings/lookup'
import { OptionIcon } from '../OptionIcon'
import { OPTION_COLORS } from './popScreen'
import '../../../styles/lookup/listPop.css'

// Card for an option opened as a pop-up: the option's colored square, the
// title and a short line, optional header buttons (extra) and X. The body
// scrolls inside a fixed height.

type Props = {
  option: LookupOption
  title: string
  sub: string
  extra?: ReactNode
  onClose: () => void
  children: ReactNode
}

export function PopShell({ option, title, sub, extra, onClose, children }: Props) {
  const card = useRef<HTMLDivElement>(null)
  usePopEscape(onClose)

  useEffect(() => {
    card.current?.focus()
  }, [])

  return (
    <div
      ref={card}
      className="stw-pop is-list"
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      style={{ '--tone': OPTION_COLORS[option] } as CSSProperties}
    >
      <header className="stw-lp-head">
        <span className="stw-lp-icon" aria-hidden="true">
          <OptionIcon option={option} />
        </span>
        <div className="stw-lp-title">
          <h3>{title}</h3>
          <span>{sub}</span>
        </div>
        {extra}
        <button type="button" className="stw-pop-icon" aria-label={LOOKUP.close} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>
      {children}
    </div>
  )
}