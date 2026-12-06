import { useStrings } from '../../../i18n/useStrings'
import type { TrackerTab } from '../../pages/TrackerHome'
import { ST_SHELL } from '../../strings/shell/shell'
import { ShellIcon } from './icons'
import '../../styles/shell/bars.css'

// The main sections with a raised Add food button in the center. Always
// shown in the app; on the website, narrow screens only.

const BAR_TABS = ['today', 'lookup', 'progress', 'plan'] as const

type BarTab = (typeof BAR_TABS)[number]

type Props = {
  tab: TrackerTab
  onTab: (tab: TrackerTab) => void
  onAdd: () => void
}

export function BottomBar({ tab, onTab, onAdd }: Props) {
  const s = useStrings(ST_SHELL)
  const [first, second, third, fourth] = BAR_TABS

  function tabButton(id: BarTab) {
    const active = id === tab || (id === 'progress' && tab === 'reports')
    return (
      <button
        key={id}
        type="button"
        className={active ? 'site-tab is-active' : 'site-tab'}
        aria-current={active ? 'page' : undefined}
        onClick={() => onTab(id)}
      >
        <span className="site-tab-icon">
          <ShellIcon name={id} size={22} stroke={active ? 2.2 : 1.8} />
        </span>
        {s[id]}
      </button>
    )
  }

  return (
    <nav className="site-bottombar" aria-label={s.tabs}>
      {tabButton(first)}
      {tabButton(second)}
      <span className="site-add-slot">
        <button type="button" className="site-add" aria-label={s.addFood} onClick={onAdd}>
          <ShellIcon name="plus" size={26} stroke={2.6} />
        </button>
      </span>
      {tabButton(third)}
      {tabButton(fourth)}
    </nav>
  )
}