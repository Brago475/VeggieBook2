import { useMemo, useState, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ShellBarContext, type ShellBar } from '../../hooks/shell/useShellBar'
import { BottomBar } from './BottomBar'
import { MiniMenu } from './MiniMenu'
import { PreviewBar } from './PreviewBar'
import { ShellIcon } from './icons'
import { ST_SHELL } from '../../strings/shell/shell'
import type { TrackerTab } from '../../pages/TrackerHome'
import '../../styles/shell/app-shell.css'

// SuperTracker2's frame inside the VeggieBook2 app: the preview notice, a
// top bar with the shared mini menu, the section name (Home Page for today)
// and an optional action button, and the shared bottom bar once tracking has
// started. No sidebar; that is website only. A full screen (useShellBar) can
// take over the top bar with a back button, its own title and action. On
// Look up the title gives way to a slot that the page fills with its search
// bar.

export type ShellAction = {
  label: string
  onClick: () => void
}

type Props = {
  tab: TrackerTab | null
  onTab: (tab: TrackerTab) => void
  onAdd: () => void
  onExit: () => void
  action?: ShellAction | null
  children: ReactNode
}

export function AppShell({ tab, onTab, onAdd, onExit, action, children }: Props) {
  const s = useStrings(ST_SHELL)
  const [bar, setBar] = useState<ShellBar | null>(null)
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  const context = useMemo(() => ({ inFrame: true, set: setBar, slot }), [slot])

  const sectionTitle = tab === 'today' ? s.homePage : tab ? s[tab] : s.appName
  const title = bar ? bar.title : sectionTitle
  const shownAction = bar ? (bar.action ?? null) : action
  const slotted = !bar && tab === 'lookup'

  return (
    <ShellBarContext.Provider value={context}>
      <div className="st2-app">
        <PreviewBar />
        <header className="st2-app-top">
          {bar ? (
            <button type="button" className="site-mini-button" aria-label={s.goBack} onClick={bar.onBack}>
              <ShellIcon name="back" size={22} stroke={2} />
            </button>
          ) : (
            <MiniMenu tab={tab} onTab={onTab} onBack={onExit} />
          )}
          {slotted ? (
            <>
              <h1 className="visually-hidden">{title}</h1>
              <div className="st2-app-slot" ref={setSlot} />
            </>
          ) : (
            <h1 className="st2-app-title">{title}</h1>
          )}
          {shownAction && (
            <button type="button" className="st2-app-action" onClick={shownAction.onClick}>
              {shownAction.label}
            </button>
          )}
        </header>
        <div className={tab ? 'st2-app-main has-bar' : 'st2-app-main'}>{children}</div>
        {tab && <BottomBar tab={tab} onTab={onTab} onAdd={onAdd} />}
      </div>
    </ShellBarContext.Provider>
  )
}