import { useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import { AccountRequired } from '../components/AccountRequired'
import { SetupForm } from '../components/SetupForm'
import { TrackerHome, type TrackerTab } from '../components/TrackerHome'
import { WelcomeScreen } from '../components/WelcomeScreen'
import { LOCKED } from '../config'
import { useSuperTracker } from '../hooks/useSuperTracker'
import { ST_SETUP } from '../strings/setup'
import '../styles/supertracker.css'

// SuperTracker2 entry, opened from the VeggieBook menu. Guests see the
// account screen; accounts see Welcome, then Setup, then the tracker.
// The website (supertrackerwebapp) passes the tab in, hides the tab bar,
// and uses the full page width (site).

type Props = {
  tab?: TrackerTab
  onTabChange?: (tab: TrackerTab) => void
  hideTabBar?: boolean
  site?: boolean
}

export function SuperTrackerWelcome({ tab, onTabChange, hideTabBar = false, site = false }: Props) {
  const t = useStrings(ST_SETUP)
  const { state, reload, save, refresh } = useSuperTracker()
  const [editing, setEditing] = useState(false)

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
          hideTabBar={hideTabBar}
        />
      )
    }
    return <WelcomeScreen onStart={() => !LOCKED && setEditing(true)} />
  }

  return <div className={site ? 'st2 is-site' : 'st2'}>{body()}</div>
}