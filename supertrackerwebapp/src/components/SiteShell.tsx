import { useState, type ReactNode } from 'react'
import { BottomBar } from '@web/supertracker/components/shell/BottomBar'
import { MiniMenu } from '@web/supertracker/components/shell/MiniMenu'
import { PreviewBar } from '@web/supertracker/components/shell/PreviewBar'
import { useLayoutSwitch } from '../hooks/useLayoutSwitch'
import { VB2_URL, type SiteTab } from '../routes'
import { SITE } from '../strings/site'
import { navGroups, navItem } from './nav'
import { NavIcon } from './NavIcons'
import { SidebarAccount } from './SidebarAccount'
import '../styles/shell.css'
import '../styles/sidebar-collapsed.css'
import '../styles/motion.css'

// The frame around every signed-in page.
// Open sidebar: logo with the collapse button, grouped sections, the VB2
// link and the account box. Collapsed sidebar: a floating card with icons
// only, dots between groups, and the open button above the account.
// The choice is kept in this browser. Narrow screens (900px or less): the
// sidebar hides, and the top bar's mini menu and the bottom bar appear;
// both are shared with the app (web/src/supertracker/shell).
// Crossing 900px plays the layout switch (styles/motion.css).
// bare: the page carries its own title, so wide screens hide the top bar.
// The shared preview notice sits above the page at every width.

const STORAGE_KEY = 'st2-site-sidebar'
const LOGO = '/supertracker/supertracker2-icon-192.png'

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'collapsed'
  } catch {
    return false
  }
}

type Props = {
  name: string
  tab: SiteTab
  onTab: (tab: SiteTab) => void
  onAdd: () => void
  onSignOut: () => Promise<void>
  bare?: boolean
  children: ReactNode
}

export function SiteShell({ name, tab, onTab, onAdd, onSignOut, bare = false, children }: Props) {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const layoutSwitch = useLayoutSwitch()
  const label = navItem(tab).label
  const toggleLabel = collapsed ? SITE.expand : SITE.collapse

  const classes = ['site']
  if (collapsed) classes.push('is-collapsed')
  if (bare) classes.push('is-bare')
  if (layoutSwitch !== 'none') classes.push(layoutSwitch)

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'collapsed' : 'open')
    } catch {
      // Storage not available; the choice lasts until the page reloads.
    }
  }

  const toggle = (
    <button
      type="button"
      className="site-toggle"
      aria-label={toggleLabel}
      title={toggleLabel}
      onClick={toggleCollapsed}
    >
      <NavIcon name={collapsed ? 'expand' : 'back'} size={18} />
    </button>
  )

  return (
    <div className={classes.join(' ')}>
      <aside className="site-sidebar">
        <div className="site-brand">
          <img className="site-brand-mark" src={LOGO} alt="" />
          <span className="site-brand-text">
            <span className="site-brand-name">{SITE.appName}</span>
            <span className="site-brand-by">{SITE.byLine}</span>
          </span>
          {!collapsed && toggle}
        </div>

        <nav className="site-nav" aria-label={SITE.sections}>
          {navGroups.map((group) => (
            <div key={group.id} className="site-nav-group" role="group" aria-label={group.label}>
              <span className="site-nav-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="site-nav-label" aria-hidden="true">
                {group.label}
              </span>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === tab ? 'site-nav-item is-active' : 'site-nav-item'}
                  aria-label={item.label}
                  aria-current={item.id === tab ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  onClick={() => onTab(item.id)}
                >
                  <NavIcon name={item.icon} />
                  <span className="site-nav-text">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="site-foot">
          <a className="site-vb2-link" href={VB2_URL} tabIndex={collapsed ? -1 : undefined}>
            <NavIcon name="back" size={16} />
            <span className="site-vb2-text">{SITE.openVb2}</span>
          </a>
          {collapsed && toggle}
          <SidebarAccount name={name} onSignOut={onSignOut} />
        </div>
      </aside>

      <div className="site-body">
        <PreviewBar />
        <header className="site-topbar">
          <MiniMenu tab={tab} onTab={onTab} backHref={VB2_URL} onSignOut={onSignOut} />
          <div className="site-topbar-text">
            <span className="site-crumb">
              {SITE.appName} / <strong>{label}</strong>
            </span>
            <h1 className="site-title">{label}</h1>
          </div>
        </header>
        <main className="site-main">{children}</main>
      </div>

      <BottomBar tab={tab} onTab={onTab} onAdd={onAdd} />
    </div>
  )
}