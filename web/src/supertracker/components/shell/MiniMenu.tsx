import { useCallback, useRef, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { TrackerTab } from '../../pages/TrackerHome'
import { ST_SHELL } from '../../strings/shell/shell'
import { ShellIcon } from './icons'
import { useDismiss } from '../../hooks/shell/useDismiss'
import '../../styles/shell/bars.css'

// The small menu under the top-left button: the sections that are not in
// the bottom bar, the way back to VeggieBook2 (a link on the website, a
// step back in the app), and Sign out where the frame offers it.

const MENU_TABS = ['recipes', 'reports'] as const

type Props = {
  tab: TrackerTab | null
  onTab?: (tab: TrackerTab) => void
  backHref?: string
  onBack?: () => void
  onSignOut?: () => void | Promise<void>
}

export function MiniMenu({ tab, onTab, backHref, onBack, onSignOut }: Props) {
  const s = useStrings(ST_SHELL)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  return (
    <div className="site-mini" ref={ref}>
      <button
        type="button"
        className="site-mini-button"
        aria-label={s.openMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <ShellIcon name="menu" size={20} />
      </button>

      {open && (
        <div className="site-mini-menu" role="menu">
          {tab !== null &&
            onTab &&
            MENU_TABS.map((id) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                className={id === tab ? 'site-mini-item is-active' : 'site-mini-item'}
                onClick={() => {
                  close()
                  onTab(id)
                }}
              >
                <ShellIcon name={id} size={20} />
                {s[id]}
              </button>
            ))}
          {backHref ? (
            <a role="menuitem" className="site-mini-item" href={backHref}>
              <ShellIcon name="back" size={20} />
              {s.back}
            </a>
          ) : (
            onBack && (
              <button
                type="button"
                role="menuitem"
                className="site-mini-item"
                onClick={() => {
                  close()
                  onBack()
                }}
              >
                <ShellIcon name="back" size={20} />
                {s.back}
              </button>
            )
          )}
          {onSignOut && (
            <button
              type="button"
              role="menuitem"
              className="site-mini-item is-danger"
              onClick={() => {
                close()
                void onSignOut()
              }}
            >
              <ShellIcon name="signout" size={20} />
              {s.signOut}
            </button>
          )}
        </div>
      )}
    </div>
  )
}