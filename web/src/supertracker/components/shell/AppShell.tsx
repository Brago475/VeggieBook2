import type { ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { BottomBar } from './BottomBar'
import { MiniMenu } from './MiniMenu'
import { ST_SHELL } from '../../strings/shell/shell'
import type { TrackerTab } from '../../pages/TrackerHome'
import '../../styles/shell/app-shell.css'

// SuperTracker2's frame inside the VeggieBook2 app: a top bar with the
// shared mini menu and the section name, and the shared bottom bar once
// tracking has started. No sidebar; that is website only.

type Props = {
  tab: TrackerTab | null
  onTab: (tab: TrackerTab) => void
  onAdd: () => void
  onExit: () => void
  children: ReactNode
}

export function AppShell({ tab, onTab, onAdd, onExit, children }: Props) {
  const s = useStrings(ST_SHELL)
  const title = tab ? s[tab] : s.appName

  return (
    <div className="st2-app">
      <header className="st2-app-top">
        <MiniMenu tab={tab} onTab={onTab} onBack={onExit} />
        <h1 className="st2-app-title">{title}</h1>
      </header>
      <div className={tab ? 'st2-app-main has-bar' : 'st2-app-main'}>{children}</div>
      {tab && <BottomBar tab={tab} onTab={onTab} onAdd={onAdd} />}
    </div>
  )
}