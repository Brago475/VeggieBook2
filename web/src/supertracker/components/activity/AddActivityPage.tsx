import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  ACTIVITY_CATEGORIES,
  searchActivities,
  type Activity,
  type ActivityCategory,
} from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { groupByType } from '../../utils/activityText'
import { ActivityIcon } from './ActivityIcon'

// Add an activity: search the whole list, or browse one category, shown by
// type ("Walking", "Walking, uphill"). A type with several kinds says how
// many; the exact kind is picked when logging. Types already in the list
// carry a check. Tapping one adds the type's general kind to My activities.

type Props = {
  inGroups: string[]
  onPick: (activity: Activity) => Promise<void>
}

type Found = {
  key: string
  list: Activity[] | null
  error: string | null
}

const MIN_QUERY = 2
const SEARCH_DELAY_MS = 250

export function AddActivityPage({ inGroups, onPick }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ActivityCategory>('walking')
  const [found, setFound] = useState<Found | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const q = query.trim()
  const words = q.length >= MIN_QUERY ? q : ''
  const key = words !== '' ? `q|${words}` : `c|${category}`
  const current = found !== null && found.key === key ? found : null
  const types = current?.list ? groupByType(current.list) : []

  // Waits for a pause in typing, and keeps each result with the search it
  // belongs to, so a slow answer never shows under a newer one.
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(
      () => {
        searchActivities(words, words !== '' ? null : category)
          .then((list) => {
            if (!cancelled) setFound({ key, list, error: null })
          })
          .catch((err) => {
            if (!cancelled) setFound({ key, list: null, error: err instanceof Error ? err.message : '' })
          })
      },
      words !== '' ? SEARCH_DELAY_MS : 0,
    )
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [words, category, key])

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

      {words === '' && (
        <div className="st2-chips" role="group" aria-label={a.categoryLabel}>
          {ACTIVITY_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`st2-chip${category === c ? ' is-on' : ''}`}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {a.categories[c]}
            </button>
          ))}
        </div>
      )}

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
        <ul className="st2a-grid">
          {types.map((type) => {
            const added = inGroups.includes(type.group)
            const sub = added
              ? a.inList
              : type.members.length > 1
                ? `${type.members.length} ${a.kinds}`
                : a[type.pick.intensity]
            return (
              <li key={type.group}>
                <button
                  type="button"
                  className={`st2a-tile${added ? ' is-in' : ''}`}
                  aria-pressed={added}
                  disabled={busy}
                  onClick={() => void pick(type.pick)}
                >
                  <span className="st2a-icon is-lg">
                    <ActivityIcon name={type.pick.icon} size={24} />
                  </span>
                  <span className="st2a-tile-name">{type.group}</span>
                  <span className="st2a-tile-level">{sub}</span>
                  {added && (
                    <span className="st2a-check" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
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

      <p className="st2a-hint">{a.tapToAdd}</p>
    </div>
  )
}