import { useStrings } from '../../../i18n/useStrings'
import type { ActivityEntry } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { clock, elapsedSeconds, entryLine } from '../../utils/activityText'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/tones.css'
import '../../styles/activity/dayList.css'

// The activities of one day on the Activity screen ("Today's activity" or
// the day picked in the week), as on the website Today: a Now card in the
// activity's color for each one in progress (timer and Finish), then a row
// per other activity (Start, or its minutes), then Add an activity. A card
// or row opens the log sheet, which also deletes.

type Props = {
  title: string
  emptyText: string
  entries: ActivityEntry[]
  now: number
  locale: string
  onOpen: (entry: ActivityEntry) => void
  onStart: (entry: ActivityEntry) => void
  onFinish: (entry: ActivityEntry) => void
  onAdd: () => void
}

export function TodayList({ title, emptyText, entries, now, locale, onOpen, onStart, onFinish, onAdd }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const active = entries.filter((e) => e.status === 'active')
  const others = entries.filter((e) => e.status !== 'active')
  const doneCount = entries.filter((e) => e.status === 'done').length

  return (
    <section className="st2dl">
      <div className="st2a-section-head">
        <h2 className="st2a-section-title">{title}</h2>
        {entries.length > 0 && (
          <span className="st2dl-count">
            {doneCount} {a.of} {entries.length} {a.doneCount}
          </span>
        )}
      </div>

      {active.map((e) => (
        <div key={e.id} className={`st2a-icon st2dl-now tone-${e.icon}`}>
          <button type="button" className="st2dl-now-open" aria-label={`${a.edit} ${e.group}`} onClick={() => onOpen(e)}>
            <span className="st2dl-now-icon" aria-hidden="true">
              <ActivityIcon name={e.icon} size={26} />
            </span>
            <span className="st2dl-now-text">
              <span className="st2dl-now-kicker">{a.now}</span>
              <strong className="st2dl-now-name">{e.group}</strong>
              <span className="st2dl-now-line">{entryLine(e, a, locale)}</span>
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

      {others.length > 0 && (
        <ul className="st2dl-rows">
          {others.map((e) => {
            const planned = e.status === 'planned'
            return (
              <li key={e.id} className="st2dl-row">
                <span className={`st2a-icon st2dl-icon tone-${e.icon}`} aria-hidden="true">
                  <ActivityIcon name={e.icon} size={20} />
                </span>
                <button type="button" className="st2dl-main" onClick={() => onOpen(e)}>
                  <strong>{e.group}</strong>
                  <span className="st2t-line">
                    <span className={`st2-dot is-${e.status}`} aria-hidden="true" />
                    <span className="visually-hidden">{planned ? a.notStarted : a.done}, </span>
                    <span className="st2t-line-text">{entryLine(e, a, locale)}</span>
                  </span>
                </button>
                {planned ? (
                  <button type="button" className="st2dl-start" onClick={() => onStart(e)}>
                    {a.start}
                  </button>
                ) : (
                  <strong className="st2dl-min">
                    {count(e.minutes)} {a.min}
                  </strong>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {entries.length === 0 && <p className="st2dl-empty">{emptyText}</p>}

      <button type="button" className="st2dl-add" onClick={onAdd}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        {a.addAnActivity}
      </button>
    </section>
  )
}