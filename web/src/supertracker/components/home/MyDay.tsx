import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityDay, ActivityEntry } from '../../api/activity/activityApi'
import { useNow } from '../../hooks/activity/useNow'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_DAY_TITLE } from '../../strings/activity/dayTitle'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_JOURNAL } from '../../strings/journal/journal'
import { ST_MY_DAY } from '../../strings/home/myDay'
import { activityDayTitle } from '../../utils/activityDayTitle'
import { byStatus } from '../../utils/activityText'
import { weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { ActivityIcon } from '../activity/ActivityIcon'
import { DayTimeline } from '../activity/DayTimeline'
import '../../styles/activity/activity.css'
import '../../styles/activity/tones.css'
import '../../styles/home/myday.css'

// My day on the Home Page (B2): the Activity tile in the Move card's look
// (the week's counted minutes and an orange bar per day, Sunday first; the
// arrow opens Activity) beside the My Journal tile (the note and feelings;
// the pencil opens the journal), then the day's activity timeline under a
// heading that names the day (Start on a not started one when onStart is
// given, Finish on a running one; a card opens Activity) and See all
// activity.

type JournalNote = { note: string; tags: readonly string[] } | null

type Props = {
  date: string
  today: string
  activity: ActivityDay | null
  activityError: string | null
  journal: JournalNote
  onOpenActivity: () => void
  onOpenJournal: () => void
  onStart?: (entry: ActivityEntry) => void
  onFinish: (entry: ActivityEntry) => void
}

const BAR_MAX = 30
const BAR_FULL_MINUTES = 60

export function MyDay({ date, activity, activityError, journal, onOpenActivity, onOpenJournal, onStart, onFinish }: Props) {
  const d = useStrings(ST_MY_DAY)
  const a = useStrings(ST_ACTIVITY)
  const dt = useStrings(ST_DAY_TITLE)
  const t = useStrings(ST_TRACKER)
  const j = useStrings(ST_JOURNAL)

  const week = activity?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const met = counted >= goal
  const entries = byStatus(activity?.entries ?? [])
  const now = useNow(entries.some((e) => e.status === 'active'))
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

      <h2 className="st2h-section">{activityDayTitle(date, t.locale, dt)}</h2>

      {entries.length === 0 ? (
        <section className="st2d-list">
          <p className="st2d-empty">{d.noActivity}</p>
          <button type="button" className="st2d-see" onClick={onOpenActivity}>
            {d.seeAll}
          </button>
        </section>
      ) : (
        <section className="st2d-acts">
          <DayTimeline
            entries={entries}
            now={now}
            locale={t.locale}
            onOpen={() => onOpenActivity()}
            onStart={onStart}
            onFinish={onFinish}
          />
          <button type="button" className="st2d-see" onClick={onOpenActivity}>
            {d.seeAll}
          </button>
        </section>
      )}
    </>
  )
}