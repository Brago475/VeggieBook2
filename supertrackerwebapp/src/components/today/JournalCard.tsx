import { useEffect, useState } from 'react'
import {
  getJournalDay,
  JOURNAL_TAGS,
  MAX_NOTE,
  MOODS,
  saveJournal,
  type JournalEntry,
  type JournalTag,
  type Mood,
} from '@web/supertracker/api/journal/journalApi'
import { JOURNAL_CARD, MOOD_DOTS, MOOD_LABELS, TAG_LABELS } from '../../strings/todayCards'
import '../../styles/today/cards.css'

// My Journal card for the desktop Eat column: how the day went (saved on
// click, a second click clears it), the day's note, tags and Add entry.

type Props = {
  date: string
}

type Change = { note?: string; tags?: JournalTag[]; mood?: Mood | null }

export function JournalCard({ date }: Props) {
  const [entry, setEntry] = useState<JournalEntry | null>(null)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setEntry(null)
    setFailed(false)
    setEditing(false)
    setError(null)
    getJournalDay(date)
      .then((d) => {
        if (live) setEntry(d.entry)
      })
      .catch(() => {
        if (live) setFailed(true)
      })
    return () => {
      live = false
    }
  }, [date])

  const note = entry?.note ?? ''
  const tags = entry?.tags ?? []
  const mood = entry?.mood ?? null

  async function save(change: Change): Promise<boolean> {
    setSaving(true)
    setError(null)
    try {
      const res = await saveJournal(date, change.note ?? note, change.tags ?? tags, change.mood)
      setEntry(res.entry)
      return true
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : JOURNAL_CARD.saveFailed)
      return false
    } finally {
      setSaving(false)
    }
  }

  function toggleTag(tag: JournalTag) {
    void save({ tags: tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag] })
  }

  function startEdit() {
    setDraft(note)
    setEditing(true)
  }

  async function saveNote() {
    if (await save({ note: draft.trim() })) setEditing(false)
  }

  return (
    <section className="stw-jr" aria-label={JOURNAL_CARD.title}>
      <div className="stw-jr-head">
        <strong>{JOURNAL_CARD.title}</strong>
        <span>{JOURNAL_CARD.howWasToday}</span>
      </div>

      {failed ? (
        <p className="stw-jr-prompt">{JOURNAL_CARD.loadFailed}</p>
      ) : (
        <>
          <div className="stw-jr-moods" role="group" aria-label={JOURNAL_CARD.howWasToday}>
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                className={m === mood ? 'stw-mood is-on' : 'stw-mood'}
                aria-pressed={m === mood}
                disabled={saving}
                onClick={() => void save({ mood: m === mood ? null : m })}
              >
                <span className="stw-mood-dot" style={{ background: MOOD_DOTS[m] }} aria-hidden="true" />
                {MOOD_LABELS[m]}
              </button>
            ))}
          </div>

          {editing ? (
            <div className="stw-jr-edit">
              <textarea
                className="stw-jr-text"
                value={draft}
                maxLength={MAX_NOTE}
                placeholder={JOURNAL_CARD.placeholder}
                aria-label={JOURNAL_CARD.prompt}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="stw-jr-actions">
                <button type="button" className="stw-btn" disabled={saving} onClick={() => setEditing(false)}>
                  {JOURNAL_CARD.cancel}
                </button>
                <button type="button" className="stw-btn is-solid" disabled={saving} onClick={() => void saveNote()}>
                  {JOURNAL_CARD.save}
                </button>
              </div>
            </div>
          ) : note ? (
            <p className="stw-jr-note">{note}</p>
          ) : (
            <p className="stw-jr-prompt">{JOURNAL_CARD.prompt}</p>
          )}

          {error !== null && (
            <p className="st2-error" role="alert">
              {error}
            </p>
          )}

          <div className="stw-jr-foot">
            <div className="stw-jr-tags">
              {JOURNAL_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={tags.includes(tag) ? 'stw-tag is-on' : 'stw-tag'}
                  aria-pressed={tags.includes(tag)}
                  disabled={saving}
                  onClick={() => toggleTag(tag)}
                >
                  {TAG_LABELS[tag]}
                </button>
              ))}
            </div>
            {!editing && (
              <button type="button" className="stw-btn is-solid" onClick={startEdit}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {note ? JOURNAL_CARD.editEntry : JOURNAL_CARD.addEntry}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}