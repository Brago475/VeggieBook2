import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityEntry, PartOfDay } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_DAY_TIMELINE } from '../../strings/activity/dayTimeline'
import { clock, clockTime, elapsedSeconds, partOfDayAt } from '../../utils/activityText'
import { count } from '../../utils/format'
import { percent } from '../../utils/stages'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/tones.css'
import '../../styles/activity/dayTimeline.css'

// The day's activities as a timeline by part of the day, shared by the
// Activity screen and Home. Status colors: running green, not started amber,
// done blue. A running activity shows its timer, Finish and progress toward
// its goal minutes. Without onStart, not started cards show no Start button.

type Slot = PartOfDay | 'anytime'

const SLOTS: Slot[] = ['morning', 'afternoon', 'evening', 'anytime']

type Props = {
  entries: ActivityEntry[]
  now: number
  locale: string
  onOpen: (e: ActivityEntry) => void
  onStart?: (e: ActivityEntry) => void
  onFinish: (e: ActivityEntry) => void
}

function slotOf(e: ActivityEntry): Slot {
  if (e.partOfDay) return e.partOfDay
  if (e.startedAt) return partOfDayAt(new Date(e.startedAt))
  return 'anytime'
}

function SlotIcon({ slot }: { slot: Slot }) {
  if (slot === 'evening') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
      </svg>
    )
  }
  if (slot === 'anytime') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  )
}

function LevelTag({ e }: { e: ActivityEntry }) {
  const a = useStrings(ST_ACTIVITY)
  return (
    <span className={`st2tl-chip is-${e.intensity}`}>
      <svg viewBox="0 0 24 24" className="is-fill" aria-hidden="true">
        <path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" />
      </svg>
      {a[e.intensity]}
    </span>
  )
}

export function DayTimeline({ entries, now, locale, onOpen, onStart, onFinish }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const s = useStrings(ST_DAY_TIMELINE)

  const groups = SLOTS.map((slot) => ({ slot, list: entries.filter((e) => slotOf(e) === slot) })).filter(
    (g) => g.list.length > 0,
  )

  function slotLabel(slot: Slot): string {
    return slot === 'anytime' ? s.anytime : a.partsOfDay[slot]
  }

  function card(e: ActivityEntry) {
    const open = (
      <button type="button" className="st2tl-open" onClick={() => onOpen(e)}>
        <span className={`st2a-icon st2tl-icon tone-${e.icon}`} aria-hidden="true">
          <ActivityIcon name={e.icon} size={18} />
        </span>
        <span className="st2tl-text">
          <strong>{e.group}</strong>
          {e.status === 'active' ? (
            <span className="st2tl-since">
              <span className="st2tl-live" aria-hidden="true" />
              {e.startedAt ? `${s.since} ${clockTime(e.startedAt, locale)}` : a.inProgress}
            </span>
          ) : (
            <span className="st2tl-tags">
              <span className={`st2tl-chip is-${e.status}`}>
                {e.status === 'done' ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="8.5" />
                    <path d="M12 7.5V12l3 2" />
                  </svg>
                )}
                {e.status === 'done' ? s.done : s.notStarted}
              </span>
              <LevelTag e={e} />
            </span>
          )}
        </span>
      </button>
    )

    if (e.status === 'active') {
      const seconds = e.startedAt ? elapsedSeconds(e.startedAt, now) : 0
      const minutes = Math.floor(seconds / 60)
      return (
        <div className="st2tl-run">
          <div className="st2tl-run-top">
            {open}
            <strong className="st2tl-clock">{clock(seconds)}</strong>
            <button type="button" className="st2tl-btn is-finish" onClick={() => onFinish(e)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
              </svg>
              {a.finish}
            </button>
          </div>
          {e.minutes > 0 && (
            <div className="st2tl-prog">
              <span className="st2tl-track" aria-hidden="true">
                <span style={{ '--pct': percent(minutes, e.minutes) } as CSSProperties} />
              </span>
              <span className="st2tl-prog-text">
                <span>
                  {count(Math.min(minutes, e.minutes))} {a.of} {count(e.minutes)} {a.min}
                </span>
                <LevelTag e={e} />
              </span>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="st2tl-card">
        {open}
        {e.status === 'planned' ? (
          onStart && (
            <button type="button" className="st2tl-btn is-start" onClick={() => onStart(e)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l10-6.5z" />
              </svg>
              {a.start}
            </button>
          )
        ) : (
          <strong className="st2tl-min">
            {count(e.minutes)} {a.min}
          </strong>
        )}
      </div>
    )
  }

  return (
    <div className="st2tl">
      <p className="st2tl-legend">
        <span className="is-active">
          <i aria-hidden="true" />
          {s.running}
        </span>
        <span className="is-planned">
          <i aria-hidden="true" />
          {s.notStarted}
        </span>
        <span className="is-done">
          <i aria-hidden="true" />
          {s.done}
        </span>
      </p>
      <ul className="st2tl-list">
        {groups.flatMap((g) => {
          const doneMin = g.list.filter((e) => e.status === 'done').reduce((sum, e) => sum + e.minutes, 0)
          return [
            <li key={`part-${g.slot}`} className="st2tl-part">
              <span>
                <SlotIcon slot={g.slot} />
                {slotLabel(g.slot)}
              </span>
              {doneMin > 0 && (
                <span className="st2tl-part-min">
                  {count(doneMin)} {a.min}
                </span>
              )}
            </li>,
            ...g.list.map((e) => (
              <li key={e.id} className={`st2tl-item is-${e.status}`}>
                <span className="st2tl-dot" aria-hidden="true" />
                {card(e)}
              </li>
            )),
          ]
        })}
      </ul>
    </div>
  )
}