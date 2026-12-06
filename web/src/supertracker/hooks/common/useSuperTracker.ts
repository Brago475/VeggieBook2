import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../utils/api'
import { getMe, saveProfile, type Me, type ProfileInput } from '../../api/common/superTrackerApi'

// Loads the account's SuperTracker2 status and plan. A 403 means a guest,
// who needs a real account to use SuperTracker2.

type State =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'error'; message: string }
  | { status: 'ready'; me: Me }

export function useSuperTracker() {
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      setState({ status: 'ready', me: await getMe() })
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setState({ status: 'guest' })
      } else {
        setState({ status: 'error', message: err instanceof Error ? err.message : '' })
      }
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Saves, then reloads so the plan matches the new answers.
  const save = useCallback(async (input: ProfileInput) => {
    await saveProfile(input)
    setState({ status: 'ready', me: await getMe() })
  }, [])

  // Reloads the profile and plan without the loading screen, so the open
  // tab stays in place. On failure the current plan is kept.
  const refresh = useCallback(async () => {
    try {
      setState({ status: 'ready', me: await getMe() })
    } catch {
      // The next full load picks up the change.
    }
  }, [])

  return { state, reload: load, save, refresh }
}