import type { CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { ActivityEntry, PartOfDay } from '@web/supertracker/api/activity/activityApi'
import { ActivityIcon } from '@web/supertracker/components/activity/ActivityIcon'
import { ST_ACTIVITY } from '@web/supertracker/strings/activity/activity'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { clock, clockTime, elapsedSeconds, partOfDayAt } from '@web/supertracker/utils/activityText'
import { count } from '@web/supertracker/utils/format'
import { percent } from '@web/supertracker/utils/stages'
import { MOVE_DAY } from '../../strings/todayCards'
import '../../styles/today/moveDay.css'

// The day's activities as a timeline by part of the day. Status colors:
// running green, not started amber, done blue. A running activity shows its
// timer, Finish and progress toward its goal minutes. Without onStart, not
// started cards show no Start button.

type Slot = PartOfDay | 'anytime'

const SLOTS: Slot[] = ['morning', 'afternoon', 'evening', 'anytime']

type Props = {
  entries: ActivityEntry[]
  now: number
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
    <span className={`stw-chip is-${e.intensity}`}>
      <svg viewBox="0 0 24 24" className="is-fill" aria-hidden="true">
        <path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" />
      </svg>
      {a[e.intensity]}
    </span>
  )
}

export function MoveDayTimeline({ entries, now, onOpen, onStart, onFinish }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)

  const groups = SLOTS.map((slot) => ({ slot, list: entries.filter((e) => slotOf(e) === slot) })).filter(
    (g) => g.list.length > 0,
  )

  function slotLabel(slot: Slot): string {
    return slot === 'anytime' ? MOVE_DAY.anytime : a.partsOfDay[slot]
  }

  function card(e: ActivityEntry) {
    const open = (
      <button type="button" className="stw-tl-open" onClick={() => onOpen(e)}>
        <span className={`stw-tl-icon st2d-icon tone-${e.icon}`} aria-hidden="true">
          <ActivityIcon name={e.icon} size={e.status === 'active' ? 19 : 18} />
        </span>
        <span className="stw-tl-text">
          <strong>{e.group}</strong>
          {e.status === 'active' ? (
            <span className="stw-tl-since">
              <span className="stw-live" aria-hidden="true" />
              {e.startedAt ? `${MOVE_DAY.since} ${clockTime(e.startedAt, t.locale)}` : a.inProgress}
            </span>
          ) : (
            <span className="stw-tl-tags">
              <span className={`stw-chip is-${e.status}`}>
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
                {e.status === 'done' ? MOVE_DAY.done : MOVE_DAY.notStarted}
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
        <div className="stw-tl-run">
          <div className="stw-tl-run-top">
            {open}
            <strong className="stw-tl-clock">{clock(seconds)}</strong>
            <button type="button" className="stw-tl-btn is-finish" onClick={() => onFinish(e)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
              </svg>
              {a.finish}
            </button>
          </div>
          {e.minutes > 0 && (
            <div className="stw-tl-prog">
              <span className="stw-tl-track" aria-hidden="true">
                <span style={{ '--pct': percent(minutes, e.minutes) } as CSSProperties} />
              </span>
              <span className="stw-tl-prog-text">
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
      <div className="stw-tl-card">
        {open}
        {e.status === 'planned' ? (
          onStart && (
            <button type="button" className="stw-tl-btn is-start" onClick={() => onStart(e)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l10-6.5z" />
              </svg>
              {a.start}
            </button>
          )
        ) : (
          <strong className="stw-tl-min">
            {count(e.minutes)} {a.min}
          </strong>
        )}
      </div>
    )
  }

  return (
    <>
      <p className="stw-legend">
        <span className="is-active">
          <i aria-hidden="true" />
          {MOVE_DAY.running}
        </span>
        <span className="is-planned">
          <i aria-hidden="true" />
          {MOVE_DAY.notStarted}
        </span>
        <span className="is-done">
          <i aria-hidden="true" />
          {MOVE_DAY.done}
        </span>
      </p>
      <ul className="stw-tl">
        {groups.flatMap((g) => {
          const doneMin = g.list.filter((e) => e.status === 'done').reduce((s, e) => s + e.minutes, 0)
          return [
            <li key={`part-${g.slot}`} className="stw-tl-part">
              <span>
                <SlotIcon slot={g.slot} />
                {slotLabel(g.slot)}
              </span>
              {doneMin > 0 && (
                <span className="stw-tl-part-min">
                  {count(doneMin)} {a.min}
                </span>
              )}
            </li>,
            ...g.list.map((e) => (
              <li key={e.id} className={`stw-tl-item is-${e.status}`}>
                <span className="stw-tl-dot" aria-hidden="true" />
                {card(e)}
              </li>
            )),
          ]
        })}
      </ul>
    </>
  )
}