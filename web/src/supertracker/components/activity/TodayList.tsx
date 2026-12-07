import { useEffect, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityEntry } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { clock, elapsedSeconds, entryLine } from '../../utils/activityText'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/tones.css'

// The logs of one day on the Activity screen ("Today" or the day picked in
// the week): one card with a row per log, in progress first, then not
// started, then done. Each row shows the type's color, a status dot, the
// minutes or the running timer, Start or Finish when it applies, and a menu
// (Edit, Delete) that opens below the dots.

type Props = {
  title: string
  emptyText: string
  entries: ActivityEntry[]
  now: number
  locale: string
  onOpen: (entry: ActivityEntry) => void
  onStart: (entry: ActivityEntry) => void
  onFinish: (entry: ActivityEntry) => void
  onDelete: (entry: ActivityEntry) => void
}

export function TodayList({ title, emptyText, entries, now, locale, onOpen, onStart, onFinish, onDelete }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const [menu, setMenu] = useState<number | null>(null)

  useEffect(() => {
    if (menu === null) return
    function away(e: MouseEvent) {
      if (!(e.target instanceof Element) || !e.target.closest('.st2t-more-wrap')) setMenu(null)
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenu(null)
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', key)
    }
  }, [menu])

  const doneCount = entries.filter((e) => e.status === 'done').length

  return (
    <section className="st2t">
      <div className="st2t-head">
        <h2 className="st2t-title">{title}</h2>
        {entries.length > 0 && (
          <span className="st2t-count">
            {doneCount} {a.of} {entries.length} {a.doneCount}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="st2t-empty">{emptyText}</p>
      ) : (
        <ul className="st2t-list">
          {entries.map((e) => {
            const active = e.status === 'active'
            const planned = e.status === 'planned'
            const statusText = active ? a.inProgress : planned ? a.notStarted : a.done
            const big =
              e.status === 'done'
                ? `${count(e.minutes)} ${a.min}`
                : active && e.startedAt
                  ? clock(elapsedSeconds(e.startedAt, now))
                  : ''
            return (
              <li key={e.id} className="st2t-row">
                <span className={`st2a-icon is-sm tone-${e.icon}`} aria-hidden="true">
                  <ActivityIcon name={e.icon} size={18} />
                </span>
                <button type="button" className="st2t-main" onClick={() => onOpen(e)}>
                  <strong>{e.group}</strong>
                  <span className="st2t-line">
                    <span className={`st2-dot is-${e.status}`} aria-hidden="true" />
                    <span className="visually-hidden">{statusText}, </span>
                    <span className="st2t-line-text">{entryLine(e, a, locale)}</span>
                  </span>
                </button>
                {big !== '' && <strong className="st2t-big">{big}</strong>}
                {active && (
                  <button type="button" className="st2t-act is-fill" onClick={() => onFinish(e)}>
                    {a.finish}
                  </button>
                )}
                {planned && (
                  <button type="button" className="st2t-act" onClick={() => onStart(e)}>
                    {a.start}
                  </button>
                )}
                <div className="st2t-more-wrap">
                  <button
                    type="button"
                    className="st2t-more"
                    aria-label={`${a.moreFor} ${e.group}`}
                    aria-haspopup="menu"
                    aria-expanded={menu === e.id}
                    onClick={() => setMenu((m) => (m === e.id ? null : e.id))}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                      <circle cx="5" cy="12" r="1.8" />
                      <circle cx="12" cy="12" r="1.8" />
                      <circle cx="19" cy="12" r="1.8" />
                    </svg>
                  </button>
                  {menu === e.id && (
                    <div className="st2t-menu" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenu(null)
                          onOpen(e)
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 20h4L19 9l-4-4L4 16z" />
                        </svg>
                        {a.edit}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="is-danger"
                        onClick={() => {
                          setMenu(null)
                          onDelete(e)
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                        </svg>
                        {a.delete}
                      </button>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}