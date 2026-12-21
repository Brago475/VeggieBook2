import { useEffect, useState } from 'react'
import { useAuth } from '@web/hooks/useAuth'
import { AuthForm } from '@web/pages/AuthForm'
import { CreateAccount } from '@web/pages/CreateAccount'
import { ForgotPassword } from '@web/pages/ForgotPassword'
import { SuperTrackerWelcome } from '@web/supertracker/pages/SuperTrackerWelcome'
import { SiteShell } from './components/SiteShell'
import { usePath } from './hooks/usePath'
import { useWide } from './hooks/useWide'
import { LookupDesk } from './pages/lookup/LookupDesk'
import { TodayDesk } from './pages/today/TodayDesk'
import { AUTH_PATHS, TAB_PATHS, authFromPath, tabFromPath, type SiteTab } from './routes'
import { SITE } from './strings/site'
import './styles/screens.css'

// SuperTracker2 website root. Accounts only: anyone not signed in sees the
// shared VB2 sign-in pages. Signed-in pages show the shared SuperTracker2
// screens inside SiteShell; the address picks the section. The + button
// opens Look up, the same as in the app; the weigh-in reminder opens
// Progress. Wide screens (more than 900px) get the desktop Today and Look up
// pages; at 900px and below every section uses the shared screens, the same
// as the app. A recipe opened from the desktop Look up shows in Recipes
// (recipeId); picking a section from the menu clears it.

export function App() {
  const { auth, signIn, register, signOut } = useAuth()
  const { path, navigate } = usePath()
  const wide = useWide()
  const [recipeId, setRecipeId] = useState<number | null>(null)
  const tab = tabFromPath(path)
  const authPage = authFromPath(path)
  const signedIn = auth.status === 'signedIn'

  // Keep the address in step with who is signed in.
  useEffect(() => {
    if (auth.status === 'loading') return
    if (signedIn && !tab) navigate(TAB_PATHS.today, true)
    if (!signedIn && !authPage) navigate(AUTH_PATHS.signin, true)
  }, [auth.status, signedIn, tab, authPage, navigate])

  if (auth.status === 'loading') return <p className="site-loading">{SITE.loading}</p>

  if (auth.status !== 'signedIn') {
    if (authPage === 'register') {
      return (
        <CreateAccount
          guestBookCount={0}
          onSubmit={register}
          onSignIn={() => navigate(AUTH_PATHS.signin, true)}
          onBack={() => navigate(AUTH_PATHS.signin)}
        />
      )
    }
    if (authPage === 'forgot') {
      return (
        <ForgotPassword
          onBack={() => navigate(AUTH_PATHS.signin)}
          onSignIn={() => navigate(AUTH_PATHS.signin, true)}
        />
      )
    }
    return (
      <AuthForm
        guestBookCount={0}
        onSubmit={signIn}
        onForgotPassword={() => navigate(AUTH_PATHS.forgot)}
        onCreateAccount={() => navigate(AUTH_PATHS.register, true)}
      />
    )
  }

  const current = tab ?? 'today'

  function go(next: SiteTab) {
    setRecipeId(null)
    navigate(TAB_PATHS[next])
  }

  function openRecipe(id: number) {
    setRecipeId(id)
    navigate(TAB_PATHS.recipes)
  }

  const deskToday = wide && current === 'today'
  const deskLookup = wide && current === 'lookup'
  const shared = (
    <SuperTrackerWelcome
      tab={current}
      onTabChange={go}
      hideTabBar
      site
      openRecipeId={current === 'recipes' ? recipeId : null}
    />
  )

  async function handleSignOut() {
    try {
      await signOut()
    } finally {
      navigate(AUTH_PATHS.signin, true)
    }
  }

  let page = shared
  if (deskToday) {
    page = <TodayDesk onLookup={() => go('lookup')} onWeighIn={() => go('progress')} fallback={shared} />
  } else if (deskLookup) {
    page = <LookupDesk onRecipe={(recipe) => openRecipe(recipe.id)} fallback={shared} />
  }

  return (
    <SiteShell
      name={auth.displayName ?? auth.email}
      tab={current}
      onTab={go}
      onAdd={() => go('lookup')}
      onSignOut={handleSignOut}
      bare={deskToday || deskLookup}
    >
      {page}
    </SiteShell>
  )
}