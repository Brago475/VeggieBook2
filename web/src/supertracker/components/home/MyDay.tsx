import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityDay, ActivityEntry } from '../../api/activity/activityApi'
import { useNow } from '../../hooks/activity/useNow'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_JOURNAL } from '../../strings/journal/journal'
import { ST_MY_DAY } from '../../strings/home/myDay'
import { byStatus, clock, elapsedSeconds, entryLine } from '../../utils/activityText'
import { weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { ActivityIcon } from '../activity/ActivityIcon'
import '../../styles/activity/activity.css'
import '../../styles/activity/tones.css'
import '../../styles/activity/dayList.css'
import '../../styles/home/myday.css'

// My day on the Home Page (B2): the Activity tile in the Move card's look
// (the week's counted minutes and an orange bar per day, Sunday first; the
// arrow opens Activity) beside the My Journal tile (the note and feelings;
// the pencil opens the journal), then the day's activities: a Now card for
// each one in progress (timer and Finish; the card opens Activity), then
// the others in their type's color with their status.

type JournalNote = { note: string; tags: readonly string[] } | null

type Props = {
  date: string
  today: string
  activity: ActivityDay | null
  activityError: string | null
  journal: JournalNote
  onOpenActivity: () => void
  onOpenJournal: () => void
  onFinish: (entry: ActivityEntry) => void
}

const BAR_MAX = 30
const BAR_FULL_MINUTES = 60

export function MyDay({ date, today, activity, activityError, journal, onOpenActivity, onOpenJournal, onFinish }: Props) {
  const d = useStrings(ST_MY_DAY)
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)
  const j = useStrings(ST_JOURNAL)

  const week = activity?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const met = counted >= goal
  const entries = byStatus(activity?.entries ?? [])
  const running = entries.filter((e) => e.status === 'active')
  const others = entries.filter((e) => e.status !== 'active')
  const now = useNow(running.length > 0)
  const tagNames = j.tags as Record<string, string>
  const tags = journal?.tags ?? []
  const noteText = journal && journal.note !== '' ? journal.note : null

  return (
    <>
      <h2 className="st2h-section">{d.myDay}</h2>
      <div className="st2d-tiles">
        <section className="st2d-tile">
          <div className="st2d-tile-top">
            <span className="st2d-icon tone-running" aria-hidden="true">
              <ActivityIcon name="running" size={18} />
            </span>
            <button type="button" className="st2d-go" aria-label={d.openActivity} onClick={onOpenActivity}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
          <h3 className="st2d-tile-title">{a.title}</h3>
          {activityError !== null ? (
            <span className="st2d-small">{a.loadFailed}</span>
          ) : (
            <>
              <p className="st2d-big">
                <strong>{count(counted)}</strong> {a.of} {goal} {a.min}
              </p>
              <ul className="st2d-bars" aria-hidden="true">
                {(week?.days ?? []).map((day) => {
                  const h = Math.max(3, Math.round(Math.min(1, day.countedMinutes / BAR_FULL_MINUTES) * BAR_MAX))
                  const cls = [day.date === date ? 'is-day' : '', day.countedMinutes > 0 ? 'is-done' : ''].join(' ').trim()
                  return (
                    <li key={day.date} className={cls}>
                      <span className="st2d-bar-track">
                        <span className="st2d-bar" style={{ '--h': `${h}px` } as CSSProperties} />
                      </span>
                      <span className="st2d-bar-day">{weekdayLetter(day.date, t.locale)}</span>
                    </li>
                  )
                })}
              </ul>
              <span className="st2d-small">{met ? a.goalMet : `${count(goal - counted)} ${a.minutesToGo}`}</span>
            </>
          )}
        </section>

        <section className="st2d-tile">
          <div className="st2d-tile-top">
            <span className="st2d-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
                <path d="M5 17a3 3 0 0 1 3-3h11M9 8h6" />
              </svg>
            </span>
            <button type="button" className="st2d-go" aria-label={d.editJournal} onClick={onOpenJournal}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 20h4L19 9l-4-4L4 16z" />
              </svg>
            </button>
          </div>
          <h3 className="st2d-tile-title">{t.journalLabel}</h3>
          <p className={noteText ? 'st2d-note' : 'st2d-note is-empty'}>{noteText ?? (tags.length > 0 ? '' : d.noNote)}</p>
          {tags.length > 0 && (
            <ul className="st2d-chips">
              {tags.map((tag) => (
                <li key={tag} className="st2d-chip">
                  {tagNames[tag] ?? tag}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <h2 className="st2h-section">{date === today ? d.todaysActivity : d.dayActivity}</h2>

      {running.length > 0 && (
        <div className="st2dl">
          {running.map((e) => (
            <div key={e.id} className={`st2a-icon st2dl-now tone-${e.icon}`}>
              <button
                type="button"
                className="st2dl-now-open"
                aria-label={`${d.openActivity}: ${e.group}`}
                onClick={onOpenActivity}
              >
                <span className="st2dl-now-icon" aria-hidden="true">
                  <ActivityIcon name={e.icon} size={26} />
                </span>
                <span className="st2dl-now-text">
                  <span className="st2dl-now-kicker">{a.now}</span>
                  <strong className="st2dl-now-name">{e.group}</strong>
                  <span className="st2dl-now-line">{entryLine(e, a, t.locale)}</span>
                </span>
              </button>
              <div className="st2dl-now-side">
                <strong className="st2dl-now-clock">{e.startedAt ? clock(elapsedSeconds(e.startedAt, now)) : ''}</strong>
                <button type="button" className="st2dl-now-btn" onClick={() => onFinish(e)}>
                  {a.finish}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <section className="st2d-list">
        {entries.length === 0 ? (
          <p className="st2d-empty">{d.noActivity}</p>
        ) : (
          others.length > 0 && (
            <ul className="st2d-rows">
              {others.map((e) => {
                const right = e.status === 'done' ? `${count(e.minutes)} ${a.min}` : ''
                const statusText = e.status === 'planned' ? a.notStarted : a.done
                return (
                  <li key={e.id} className="st2d-row">
                    <span className={`st2d-icon is-row tone-${e.icon}`} aria-hidden="true">
                      <ActivityIcon name={e.icon} />
                    </span>
                    <span className="st2d-row-text">
                      <strong>{e.group}</strong>
                      <span className="st2d-row-line">
                        <span className={`st2-dot is-${e.status}`} aria-hidden="true" />
                        <span className="visually-hidden">{statusText}, </span>
                        <span className="st2d-row-line-text">{entryLine(e, a, t.locale)}</span>
                      </span>
                    </span>
                    {right !== '' && <strong className="st2d-row-min">{right}</strong>}
                  </li>
                )
              })}
            </ul>
          )
        )}
        <button type="button" className="st2d-see" onClick={onOpenActivity}>
          {d.seeAll}
        </button>
      </section>
    </>
  )
}