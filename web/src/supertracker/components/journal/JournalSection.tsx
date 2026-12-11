import { useEffect, useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  getJournalDay,
  JOURNAL_TAGS,
  MAX_NOTE,
  MOODS,
  saveJournal,
  type JournalEntry,
  type JournalTag,
  type Mood,
} from '../../api/journal/journalApi'
import { ST_JOURNAL } from '../../strings/journal/journal'
import '../../styles/journal/journal.css'

// My Journal on Today: how the day went (saved on tap, a second tap clears
// it), plus the day's private note and tags, written or edited in place.
// Loads itself for the day being viewed.

type Props = {
  date: string
}

export function JournalSection({ date }: Props) {
  const j = useStrings(ST_JOURNAL)
  const [entry, setEntry] = useState<JournalEntry | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState('')
  const [tags, setTags] = useState<JournalTag[]>([])
  const [busy, setBusy] = useState(false)
  const [moodBusy, setMoodBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setLoaded(false)
    setFailed(false)
    setEditing(false)
    setError(null)
    getJournalDay(date)
      .then((res) => {
        if (!live) return
        setEntry(res.entry)
        setLoaded(true)
      })
      .catch((err) => {
        if (!live) return
        setError(err instanceof Error && err.message ? err.message : j.loadFailed)
        setFailed(true)
        setLoaded(true)
      })
    return () => {
      live = false
    }
  }, [date, j.loadFailed])

  const mood = entry?.mood ?? null
  const hasNote = entry !== null && (entry.note !== '' || entry.tags.length > 0)

  function startEdit() {
    setNote(entry?.note ?? '')
    setTags(entry?.tags ?? [])
    setError(null)
    setEditing(true)
  }

  function toggle(tag: JournalTag) {
    setTags((current) => (current.includes(tag) ? current.filter((x) => x !== tag) : [...current, tag]))
  }

  async function pickMood(m: Mood) {
    setMoodBusy(true)
    setError(null)
    try {
      const res = await saveJournal(date, entry?.note ?? '', entry?.tags ?? [], m === mood ? null : m)
      setEntry(res.entry)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : j.moodFailed)
    } finally {
      setMoodBusy(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (note.length > MAX_NOTE) {
      setError(j.errLong)
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await saveJournal(date, note, tags)
      setEntry(res.entry)
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  // Clears the note and tags; the mood stays.
  async function clear() {
    setBusy(true)
    setError(null)
    try {
      const res = await saveJournal(date, '', [])
      setEntry(res.entry)
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="st2-meal st2-journal">
      <header className="st2-meal-head">
        <h3 className="st2-meal-title">{j.title}</h3>
        {hasNote && !editing && (
          <button type="button" className="st2-meal-copy" onClick={startEdit}>
            {j.edit}
          </button>
        )}
      </header>

      {!loaded ? (
        <p className="st2-meal-empty">{j.loading}</p>
      ) : (
        <>
          {!failed && (
            <div className="st2-journal-mood-wrap">
              <p className="st2-journal-ask">{j.howWasToday}</p>
              <div className="st2-journal-moods" role="group" aria-label={j.howWasToday}>
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`st2-journal-mood${m === mood ? ' is-on' : ''}`}
                    aria-pressed={m === mood}
                    disabled={moodBusy}
                    onClick={() => void pickMood(m)}
                  >
                    <span className={`st2-journal-dot is-${m}`} aria-hidden="true" />
                    {j.moods[m]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!editing && error !== null && (
            <p className="st2-error st2-journal-error" role="alert">
              {error}
            </p>
          )}

          {editing ? (
            <form className="st2-journal-form" onSubmit={save}>
              <p className="st2-hint">{j.private}</p>
              <div className="st2-journal-tags" role="group" aria-label={j.tagsLabel}>
                {JOURNAL_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`st2-chip${tags.includes(tag) ? ' is-on' : ''}`}
                    aria-pressed={tags.includes(tag)}
                    onClick={() => toggle(tag)}
                  >
                    {j.tags[tag]}
                  </button>
                ))}
              </div>
              <label className="visually-hidden" htmlFor={`st2-journal-${date}`}>
                {j.label}
              </label>
              <textarea
                id={`st2-journal-${date}`}
                className="st2-input st2-journal-text"
                rows={4}
                maxLength={MAX_NOTE}
                placeholder={j.placeholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                autoFocus
              />
              <p className="st2-journal-count">
                {note.length.toLocaleString('en-US')} / {MAX_NOTE.toLocaleString('en-US')}
              </p>
              {error !== null && (
                <p className="st2-error" role="alert">
                  {error}
                </p>
              )}
              <div className="st2-journal-actions">
                <button type="submit" className="st2-chip is-on" disabled={busy}>
                  {busy ? j.saving : j.save}
                </button>
                <button type="button" className="st2-meal-copy" disabled={busy} onClick={() => setEditing(false)}>
                  {j.cancel}
                </button>
                {hasNote && (
                  <button type="button" className="st2-meal-copy" disabled={busy} onClick={() => void clear()}>
                    {j.clear}
                  </button>
                )}
              </div>
            </form>
          ) : hasNote && entry ? (
            <div className="st2-journal-body">
              {entry.tags.length > 0 && (
                <div className="st2-journal-tags">
                  {entry.tags.map((tag) => (
                    <span key={tag} className="st2-journal-tag">
                      {j.tags[tag]}
                    </span>
                  ))}
                </div>
              )}
              {entry.note !== '' && <p className="st2-journal-note">{entry.note}</p>}
            </div>
          ) : (
            <>
              {!failed && <p className="st2-meal-empty">{j.prompt}</p>}
              <button type="button" className="st2-meal-add" onClick={startEdit}>
                + {j.write}
              </button>
            </>
          )}
        </>
      )}
    </section>
  )
}