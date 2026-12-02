import { useCallback, useRef, useState } from 'react'
import { useDismiss } from '../hooks/useDismiss'
import { SITE } from '../strings/site'
import { NavIcon } from './NavIcons'

// The signed-in account at the foot of the sidebar. Opens a small menu
// with Sign out.

type Props = {
  name: string
  onSignOut: () => Promise<void>
}

export function SidebarAccount({ name, onSignOut }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  return (
    <div className="site-account" ref={ref}>
      {open && (
        <div className="site-account-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="site-menu-item is-danger"
            onClick={() => {
              close()
              void onSignOut()
            }}
          >
            <NavIcon name="signout" size={16} />
            {SITE.signOut}
          </button>
        </div>
      )}
      <button
        type="button"
        className="site-account-chip"
        aria-label={name}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="site-avatar" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="site-account-text">
          <span className="site-account-name">{name}</span>
          <span className="site-account-sub">{SITE.signedIn}</span>
        </span>
        <span className="site-account-arrow">
          <NavIcon name="updown" size={16} />
        </span>
      </button>
    </div>
  )
}