import { useStrings } from '../../../i18n/useStrings'
import type { ActivityEntry } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { DayTimeline } from './DayTimeline'
import '../../styles/activity/dayList.css'

// The activities of one day on the Activity screen, under a heading that
// names the day: the day's timeline by part of the day (Start on today
// only, Finish, minutes), then Add an activity. A card opens the log sheet,
// which also deletes.

type Props = {
  title: string
  emptyText: string
  entries: ActivityEntry[]
  now: number
  locale: string
  onOpen: (entry: ActivityEntry) => void
  onStart?: (entry: ActivityEntry) => void
  onFinish: (entry: ActivityEntry) => void
  onAdd: () => void
}

export function TodayList({ title, emptyText, entries, now, locale, onOpen, onStart, onFinish, onAdd }: Props) {
  const a = useStrings(ST_ACTIVITY)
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

      {entries.length > 0 ? (
        <DayTimeline
          entries={entries}
          now={now}
          locale={locale}
          onOpen={onOpen}
          onStart={onStart}
          onFinish={onFinish}
        />
      ) : (
        <p className="st2dl-empty">{emptyText}</p>
      )}

      <button type="button" className="st2dl-add" onClick={onAdd}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        {a.addAnActivity}
      </button>
    </section>
  )
}