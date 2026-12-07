import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { getActivityTypes, type Activity, type ActivityTypeInfo } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/tones.css'

// Add an activity: the main types (Walking, Running, Cycling and so on),
// each with its color, icon and number of kinds; search finds every other
// type. Types already in the list carry a check. Tapping one adds it to My
// activities when needed and opens the log sheet for it.

type Props = {
  inGroups: string[]
  onPick: (activity: Activity) => Promise<void>
}

type Found = {
  key: string
  list: ActivityTypeInfo[] | null
  error: string | null
}

const MIN_QUERY = 2
const SEARCH_DELAY_MS = 250

export function AddActivityPage({ inGroups, onPick }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<Found | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const q = query.trim()
  const words = q.length >= MIN_QUERY ? q : ''
  const current = found !== null && found.key === words ? found : null
  const types = current?.list ?? []

  // Waits for a pause in typing, and keeps each result with the search it
  // belongs to, so a slow answer never shows under a newer one.
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(
      () => {
        getActivityTypes(words)
          .then((list) => {
            if (!cancelled) setFound({ key: words, list, error: null })
          })
          .catch((err) => {
            if (!cancelled) setFound({ key: words, list: null, error: err instanceof Error ? err.message : '' })
          })
      },
      words !== '' ? SEARCH_DELAY_MS : 0,
    )
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [words])

  async function pick(activity: Activity) {
    setBusy(true)
    setError(null)
    try {
      await onPick(activity)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setBusy(false)
    }
  }

  return (
    <div className="st2a-add">
      <label className="st2a-search">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          autoComplete="off"
          aria-label={a.searchLabel}
          placeholder={a.searchLabel}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {error !== null && (
        <p className="st2-error" role="alert">
          {error || a.loadFailed}
        </p>
      )}

      {current === null ? (
        <p className="st2-hint">{a.searching}</p>
      ) : current.error !== null ? (
        <p className="st2-error">{current.error || a.loadFailed}</p>
      ) : types.length === 0 ? (
        <p className="st2-hint">{a.noResults}</p>
      ) : (
        <ul className="st2a-grid is-3">
          {types.map((type) => {
            const added = inGroups.includes(type.group)
            const sub = type.count > 1 ? `${type.count} ${a.kinds}` : a[type.pick.intensity]
            return (
              <li key={type.group}>
                <button
                  type="button"
                  className={`st2a-tile${added ? ' is-in' : ''}`}
                  aria-pressed={added}
                  disabled={busy}
                  onClick={() => void pick(type.pick)}
                >
                  <span className={`st2a-icon is-sm tone-${type.icon}`} aria-hidden="true">
                    <ActivityIcon name={type.icon} size={18} />
                  </span>
                  <span className="st2a-tile-name">{type.group}</span>
                  <span className="st2a-tile-level">{added ? a.inList : sub}</span>
                  {added && (
                    <span className="st2a-check" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}