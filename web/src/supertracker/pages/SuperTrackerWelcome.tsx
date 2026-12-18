import { useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import { AccountRequired } from '../components/setup/AccountRequired'
import { SetupForm } from '../components/setup/SetupForm'
import { WelcomeScreen } from '../components/setup/WelcomeScreen'
import { AppShell } from '../components/shell/AppShell'
import { LOCKED } from '../config'
import { useSuperTracker } from '../hooks/common/useSuperTracker'
import { ST_PLAN } from '../strings/plan/plan'
import { ST_SETUP } from '../strings/setup/setup'
import { TrackerHome, type TrackerTab } from './TrackerHome'
import '../styles/supertracker.css'

// SuperTracker2 entry. Guests see the account screen; accounts see
// Welcome, then Setup, then the tracker.
// The section comes from the address: the VeggieBook2 app passes it in from
// utils/routes.ts, the website (supertrackerwebapp) from its own routes.
// In the app (onExit given) it runs in its own frame (AppShell): mini menu
// top bar and bottom bar, no VeggieBook masthead. My plan's Edit sits in the
// app's top bar. The website hides the tab bar and uses the full page
// width (site). openRecipeId opens Recipes on one recipe (website).

type Props = {
  tab?: TrackerTab
  onTabChange?: (tab: TrackerTab) => void
  hideTabBar?: boolean
  site?: boolean
  openRecipeId?: number | null
  onExit?: () => void
}

export function SuperTrackerWelcome({ tab, onTabChange, hideTabBar = false, site = false, openRecipeId = null, onExit }: Props) {
  const t = useStrings(ST_SETUP)
  const p = useStrings(ST_PLAN)
  const { state, reload, save, refresh } = useSuperTracker()
  const [editing, setEditing] = useState(false)
  const inApp = !site && onExit !== undefined
  const current = tab ?? 'today'

  function tracking(): boolean {
    if (state.status === 'loading' || state.status === 'guest' || state.status === 'error') return false
    return !editing && state.me.profile !== null && state.me.plan !== null
  }

  function changeTab(next: TrackerTab) {
    onTabChange?.(next)
  }

  function body() {
    if (state.status === 'loading') return <p className="st2-soon">{t.loading}</p>
    if (state.status === 'guest') return <AccountRequired />
    if (state.status === 'error') {
      return (
        <section className="st2-panel">
          <p className="st2-error">{state.message || t.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={() => void reload()}>
            {t.retry}
          </button>
        </section>
      )
    }

    const { profile, plan } = state.me
    if (editing) {
      return (
        <SetupForm
          initial={profile}
          onSave={async (input) => {
            await save(input)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      )
    }
    if (profile && plan) {
      return (
        <TrackerHome
          profile={profile}
          plan={plan}
          onEdit={() => setEditing(true)}
          onWeightChanged={refresh}
          tab={tab}
          onTabChange={onTabChange}
          hideTabBar={inApp || hideTabBar}
          editInFrame={inApp}
          openRecipeId={openRecipeId}
        />
      )
    }
    return <WelcomeScreen onStart={() => !LOCKED && setEditing(true)} />
  }

  const content = <div className={site ? 'st2 is-site' : 'st2'}>{body()}</div>

  if (!inApp || !onExit) return content

  const showTracker = tracking()

  return (
    <AppShell
      tab={showTracker ? current : null}
      onTab={changeTab}
      onAdd={() => changeTab('lookup')}
      onExit={onExit}
      action={showTracker && current === 'plan' ? { label: p.edit, onClick: () => setEditing(true) } : null}
    >
      {content}
    </AppShell>
  )
}