import type { SiteTab } from '../routes'
import { SITE } from '../strings/site'
import { BAR_TABS, navItem } from './nav'
import { NavIcon } from './NavIcons'

// Narrow screens only: the main sections with a raised Add food button in
// the center, matching the app layout.

type Props = {
  tab: SiteTab
  onTab: (tab: SiteTab) => void
  onAdd: () => void
}

export function BottomBar({ tab, onTab, onAdd }: Props) {
  const [first, second, third, fourth] = BAR_TABS

  function tabButton(id: SiteTab) {
    const item = navItem(id)
    const active = id === tab
    return (
      <button
        key={id}
        type="button"
        className={active ? 'site-tab is-active' : 'site-tab'}
        aria-current={active ? 'page' : undefined}
        onClick={() => onTab(id)}
      >
        <span className="site-tab-icon">
          <NavIcon name={item.icon} size={22} stroke={active ? 2.2 : 1.8} />
        </span>
        {item.label}
      </button>
    )
  }

  return (
    <nav className="site-bottombar" aria-label={SITE.tabs}>
      {tabButton(first)}
      {tabButton(second)}
      <span className="site-add-slot">
        <button type="button" className="site-add" aria-label={SITE.addFood} onClick={onAdd}>
          <NavIcon name="plus" size={26} stroke={2.6} />
        </button>
      </span>
      {tabButton(third)}
      {tabButton(fourth)}
    </nav>
  )
}