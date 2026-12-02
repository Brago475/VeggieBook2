import { useCallback, useRef, useState } from 'react'
import { useDismiss } from '../hooks/useDismiss'
import { VB2_URL, type SiteTab } from '../routes'
import { SITE } from '../strings/site'
import { MENU_TABS, navItem } from './nav'
import { NavIcon } from './NavIcons'

// Narrow screens only: the small menu under the top-left button. Holds the
// sections that are not in the bottom bar, the VB2 link and Sign out.

type Props = {
  tab: SiteTab
  onTab: (tab: SiteTab) => void
  onSignOut: () => Promise<void>
}

export function MiniMenu({ tab, onTab, onSignOut }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(ref, open, close)

  return (
    <div className="site-mini" ref={ref}>
      <button
        type="button"
        className="site-mini-button"
        aria-label={SITE.openMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <NavIcon name="menu" size={20} />
      </button>

      {open && (
        <div className="site-mini-menu" role="menu">
          {MENU_TABS.map((id) => {
            const item = navItem(id)
            return (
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
                <NavIcon name={item.icon} size={20} />
                {item.label}
              </button>
            )
          })}
          <a role="menuitem" className="site-mini-item" href={VB2_URL}>
            <NavIcon name="back" size={20} />
            {SITE.openVb2}
          </a>
          <button
            type="button"
            role="menuitem"
            className="site-mini-item is-danger"
            onClick={() => {
              close()
              void onSignOut()
            }}
          >
            <NavIcon name="signout" size={20} />
            {SITE.signOut}
          </button>
        </div>
      )}
    </div>
  )
}