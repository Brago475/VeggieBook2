import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { getJournalRange, type JournalEntry } from '../../api/journal/journalApi'
import { ST_JOURNAL } from '../../strings/journal/journal'
import { ST_TRACKER } from '../../strings/common/tracker'
import { longDate } from '../../utils/dates'
import '../../styles/journal/journal.css'

// Journal notes in the report's range, newest first.

type Props = {
  from: string
  to: string
}

export function ReportJournal({ from, to }: Props) {
  const j = useStrings(ST_JOURNAL)
  const t = useStrings(ST_TRACKER)
  const [notes, setNotes] = useState<JournalEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setNotes(null)
    setError(null)
    getJournalRange(from, to)
      .then((rows) => live && setNotes(rows))
      .catch((err) => live && setError(err instanceof Error && err.message ? err.message : j.loadFailed))
    return () => {
      live = false
    }
  }, [from, to, j.loadFailed])

  return (
    <section className="st2-plan-section">
      <h2 className="st2-plan-h2">{j.title}</h2>
      {error !== null ? (
        <p className="st2-error">{error}</p>
      ) : notes === null ? (
        <p className="st2-hint">{j.loading}</p>
      ) : notes.length === 0 ? (
        <p className="st2-hint">{j.noNotes}</p>
      ) : (
        <>
          <p className="st2-hint">
            {notes.length} {notes.length === 1 ? j.noteInRange : j.notesInRange}
          </p>
          <ul className="st2-journal-list">
            {notes.map((n) => (
              <li key={n.date} className="st2-journal-item">
                <p className="st2-journal-date">{longDate(n.date, t.locale)}</p>
                {n.tags.length > 0 && (
                  <div className="st2-journal-tags">
                    {n.tags.map((tag) => (
                      <span key={tag} className="st2-journal-tag">
                        {j.tags[tag]}
                      </span>
                    ))}
                  </div>
                )}
                {n.note !== '' && <p className="st2-journal-note">{n.note}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}