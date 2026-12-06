import { useEffect, useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  ACTIVITY_CATEGORIES,
  addActivity,
  countedMinutes,
  getRecentActivities,
  parseMinutes,
  searchActivities,
  type Activity,
  type ActivityCategory,
  type ActivityWeek,
} from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { count } from '../../utils/format'
import '../../styles/setup/setup.css'

// "Add activity": search or browse the activity list (or pick a recent
// one), then choose minutes. Shows how much counts toward the weekly goal
// before saving.

type Props = {
  date: string
  dayName: string
  week: ActivityWeek | null
  onAdded: () => void
  onDone: () => void
}

type Found = {
  key: string
  list: Activity[] | null
  error: string | null
}

const PRESETS = [15, 30, 60] as const
const MIN_QUERY = 2
const SEARCH_DELAY_MS = 250

export function AddActivity({ date, dayName, week, onAdded, onDone }: Props) {
  const a = useStrings(ST_ACTIVITY)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ActivityCategory | null>(null)
  const [found, setFound] = useState<Found | null>(null)
  const [recent, setRecent] = useState<Activity[]>([])
  const [chosen, setChosen] = useState<Activity | null>(null)
  const [preset, setPreset] = useState<number | null>(30)
  const [otherText, setOtherText] = useState('')
  const [saving, setSaving] = useState(false)
  const [added, setAdded] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const q = query.trim()
  const words = q.length >= MIN_QUERY ? q : ''
  const searchable = words !== '' || category !== null
  const key = `${words}|${category ?? ''}`
  const current = found !== null && found.key === key ? found : null

  useEffect(() => {
    let cancelled = false
    getRecentActivities()
      .then((list) => {
        if (!cancelled) setRecent(list)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Waits for a pause in typing, and keeps each result with the search it
  // belongs to, so a slow answer never shows under a newer search.
  useEffect(() => {
    if (!searchable) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      searchActivities(words, category)
        .then((list) => {
          if (!cancelled) setFound({ key, list, error: null })
        })
        .catch((err) => {
          if (!cancelled) setFound({ key, list: null, error: err instanceof Error ? err.message : '' })
        })
    }, SEARCH_DELAY_MS)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [searchable, words, category, key])

  const minutes = preset ?? parseMinutes(otherText)

  function pick(activity: Activity) {
    setChosen(activity)
    setPreset(30)
    setOtherText('')
    setAdded(null)
    setError(null)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!chosen) return
    if (minutes === null) {
      setError(a.errMinutes)
      return
    }
    setSaving(true)
    setError(null)
    try {
      await addActivity(date, chosen.id, minutes)
      setAdded(`${a.added}: ${chosen.name}, ${minutes} ${a.min}`)
      setRecent((prev) => [chosen, ...prev.filter((r) => r.id !== chosen.id)].slice(0, 10))
      setChosen(null)
      onAdded()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  function countsText(activity: Activity, value: number): string {
    if (activity.intensity === 'light') return a.lightNote
    const counted = countedMinutes(activity.intensity, value)
    const twice = activity.intensity === 'vigorous' ? ` (${a.countsTwice})` : ''
    return `${a.countsAs} ${count(counted)} ${a.minutesToward}${twice}`
  }

  return (
    <form className="st2-setup" onSubmit={submit} noValidate>
      <header className="st2-setup-head">
        <h1 className="library-title st2-title">{a.addTitle}</h1>
        <p className="st2-hint">
          {a.forDay} {dayName}
          {week !== null && `. ${count(week.countedMinutes)} ${a.of} ${week.goal} ${a.minutesThisWeek}`}
        </p>
      </header>

      {chosen === null ? (
        <>
          <div className="st2-field">
            <label className="st2-label" htmlFor="st2-act-q">
              {a.searchLabel}
            </label>
            <input
              id="st2-act-q"
              className="st2-input"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setAdded(null)
              }}
            />
            <p className="st2-hint">{a.searchHint}</p>
          </div>

          <div className="st2-chips" role="group" aria-label={a.categoryLabel}>
            <button
              type="button"
              className={`st2-chip${category === null ? ' is-on' : ''}`}
              aria-pressed={category === null}
              onClick={() => setCategory(null)}
            >
              {a.categories.all}
            </button>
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

          {searchable ? (
            current === null ? (
              <p className="st2-hint">{a.searching}</p>
            ) : current.error !== null ? (
              <p className="st2-error">{current.error}</p>
            ) : current.list !== null && current.list.length === 0 ? (
              <p className="st2-hint">{a.noResults}</p>
            ) : (
              <ActivityList list={current.list ?? []} onPick={pick} />
            )
          ) : (
            <section className="st2-plan-section">
              <h2 className="st2-plan-h2">{a.recent}</h2>
              {recent.length === 0 ? (
                <p className="st2-hint">{a.noRecent}</p>
              ) : (
                <ActivityList list={recent} onPick={pick} />
              )}
            </section>
          )}
        </>
      ) : (
        <>
          <button type="button" className="st2-guide st2-back" onClick={() => setChosen(null)}>
            ‹ {a.back}
          </button>
          <p className="st2-food-name">{chosen.name}</p>
          <p className="st2-act-meta">
            <span className={`st2-act-tag is-${chosen.intensity}`}>{a[chosen.intensity]}</span>
            {chosen.muscle && <span className="st2-act-tag is-muscle">{a.muscleTag}</span>}
          </p>

          <div className="st2-field">
            <span className="st2-label">{a.howLong}</span>
            <div className="st2-amounts" role="group" aria-label={a.howLong}>
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`st2-pill${preset === p ? ' is-on' : ''}`}
                  aria-pressed={preset === p}
                  onClick={() => setPreset(p)}
                >
                  {p} {a.min}
                </button>
              ))}
              <button
                type="button"
                className={`st2-pill${preset === null ? ' is-on' : ''}`}
                aria-pressed={preset === null}
                onClick={() => setPreset(null)}
              >
                {a.other}
              </button>
            </div>
            {preset === null && (
              <div className="st2-units">
                <input
                  className="st2-input"
                  inputMode="numeric"
                  aria-label={a.minutesLabel}
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                />
                <span className="st2-unit">{a.minutesWord}</span>
              </div>
            )}
            {preset === null && <p className="st2-hint">{a.otherHint}</p>}
          </div>

          {minutes !== null && <p className="st2-act-count">{countsText(chosen, minutes)}</p>}
        </>
      )}

      {added !== null && (
        <p className="st2-added" role="status">
          {added}
        </p>
      )}
      {error !== null && (
        <p className="st2-error" role="alert">
          {error}
        </p>
      )}

      <div className="st2-form-actions">
        <button type="submit" className="st2-start" disabled={saving || chosen === null}>
          {saving ? a.adding : a.add}
        </button>
        <button type="button" className="st2-guide" onClick={onDone} disabled={saving}>
          {a.done}
        </button>
      </div>
    </form>
  )
}

function ActivityList({ list, onPick }: { list: Activity[]; onPick: (activity: Activity) => void }) {
  const a = useStrings(ST_ACTIVITY)
  return (
    <ul className="st2-results">
      {list.map((act) => (
        <li key={act.id}>
          <button type="button" className="st2-result" onClick={() => onPick(act)}>
            <span className="st2-result-name">{act.name}</span>
            <span className="st2-hint">
              {a[act.intensity]}, {a.categories[act.category].toLowerCase()}
              {act.muscle ? `, ${a.muscleTag.toLowerCase()}` : ''}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}