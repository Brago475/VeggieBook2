import type { CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import {
  countedMinutes,
  finishActivity,
  startActivity,
  type ActivityDay,
  type ActivityEntry,
} from '@web/supertracker/api/activity/activityApi'
import { ActivityIcon } from '@web/supertracker/components/activity/ActivityIcon'
import { useNow } from '@web/supertracker/hooks/activity/useNow'
import { ST_ACTIVITY } from '@web/supertracker/strings/activity/activity'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { byStatus, clock, elapsedSeconds, entryLine, partOfDayAt } from '@web/supertracker/utils/activityText'
import { weekdayLetter } from '@web/supertracker/utils/dates'
import { count } from '@web/supertracker/utils/format'
import { percent } from '@web/supertracker/utils/stages'
import { TODAY } from '../../strings/today'
import '@web/supertracker/styles/activity/activity.css'
import '@web/supertracker/styles/activity/tones.css'
import '@web/supertracker/styles/home/myday.css'
import '../../styles/today/move.css'

// Move column: the week's counted minutes, minutes by day, week stats, the
// day's activities (a Now card while one is in progress) and what today's
// plans add. Logging and editing happen on the shared Activity screen.

type Props = {
  date: string
  today: string
  activity: ActivityDay | null
  error: string | null
  onReload: () => void
  onOpenActivity: () => void
}

const BAR_FULL_MINUTES = 60

export function MoveColumn({ date, today, activity, error, onReload, onOpenActivity }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)

  const week = activity?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const entries = byStatus(activity?.entries ?? [])
  const active = entries.filter((e) => e.status === 'active')
  const others = entries.filter((e) => e.status !== 'active')
  const now = useNow(active.length > 0)

  const activeDays = (week?.days ?? []).filter((d) => d.countedMinutes > 0).length
  const toGo = Math.max(0, goal - counted)
  const planned = entries
    .filter((e) => e.status !== 'done')
    .reduce((s, e) => s + countedMinutes(e.intensity, e.minutes), 0)
  const withPlans = counted + planned

  async function start(e: ActivityEntry) {
    await startActivity(e.id)
    onReload()
  }

  async function finish(e: ActivityEntry) {
    await finishActivity(e.id, undefined, partOfDayAt())
    onReload()
  }

  return (
    <section className="stw-lane stw-move">
      <header className="stw-move-head">
        <span className="stw-move-icon st2d-icon tone-running" aria-hidden="true">
          <ActivityIcon name="running" size={22} />
        </span>
        <div>
          <span className="stw-move-kicker">{TODAY.move}</span>
          <p className="stw-move-big">
            <strong>{count(counted)}</strong> {a.of} {count(goal)} {TODAY.minThisWeek}
          </p>
        </div>
      </header>
      <div className="stw-bar" aria-hidden="true">
        <span style={{ '--pct': percent(counted, goal) } as CSSProperties} />
      </div>

      {error !== null ? (
        <div className="st2-panel">
          <p className="st2-error">{a.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onReload}>
            {a.retry}
          </button>
        </div>
      ) : (
        <>
          <p className="stw-lane-head">
            <span>{TODAY.minutesByDay}</span>
          </p>
          <ul className="stw-mins" aria-hidden="true">
            {(week?.days ?? []).map((d) => (
              <li key={d.date} className={d.date === date ? 'is-day' : undefined}>
                <span className="stw-mins-num">{d.countedMinutes > 0 ? count(d.countedMinutes) : ''}</span>
                <span className="stw-mins-track">
                  <span style={{ '--pct': Math.min(100, (d.countedMinutes / BAR_FULL_MINUTES) * 100) } as CSSProperties} />
                </span>
                <span className="stw-mins-day">{weekdayLetter(d.date, t.locale)}</span>
              </li>
            ))}
          </ul>

          <dl className="stw-stats">
            <div>
              <dt>{TODAY.activeDays}</dt>
              <dd>{activeDays}</dd>
            </div>
            <div>
              <dt>{TODAY.minutes}</dt>
              <dd>{count(counted)}</dd>
            </div>
            <div>
              <dt>{TODAY.toGo}</dt>
              <dd>{count(toGo)}</dd>
            </div>
          </dl>

          <p className="stw-lane-head">
            <span>{date === today ? TODAY.todaysActivity : TODAY.dayActivity}</span>
            {entries.length > 0 && (
              <span>
                {entries.filter((e) => e.status === 'done').length} {a.of} {entries.length} {a.doneCount}
              </span>
            )}
          </p>

          {active.map((e) => (
            <div key={e.id} className={`stw-now st2d-icon tone-${e.icon}`}>
              <span className="stw-now-icon" aria-hidden="true">
                <ActivityIcon name={e.icon} size={26} />
              </span>
              <div className="stw-now-text">
                <span className="stw-now-kicker">{TODAY.now}</span>
                <strong className="stw-now-name">{e.group}</strong>
                <span className="stw-now-line">{entryLine(e, a, t.locale)}</span>
              </div>
              <div className="stw-now-side">
                <strong className="stw-now-clock">{e.startedAt ? clock(elapsedSeconds(e.startedAt, now)) : ''}</strong>
                <button type="button" className="stw-now-btn" onClick={() => void finish(e)}>
                  {a.finish}
                </button>
              </div>
            </div>
          ))}

          {others.length > 0 && (
            <ul className="stw-acts">
              {others.map((e) => (
                <li key={e.id} className="stw-act">
                  <span className={`st2d-icon tone-${e.icon}`} aria-hidden="true">
                    <ActivityIcon name={e.icon} size={20} />
                  </span>
                  <button type="button" className="stw-act-main" onClick={onOpenActivity}>
                    <strong>{e.group}</strong>
                    <span className="stw-act-line">
                      <span className={`st2-dot is-${e.status}`} aria-hidden="true" />
                      <span className="stw-act-line-text">{entryLine(e, a, t.locale)}</span>
                    </span>
                  </button>
                  {e.status === 'planned' ? (
                    <button type="button" className="stw-act-start" onClick={() => void start(e)}>
                      {a.start}
                    </button>
                  ) : (
                    <strong className="stw-act-min">
                      {count(e.minutes)} {a.min}
                    </strong>
                  )}
                </li>
              ))}
            </ul>
          )}

          {entries.length === 0 && <p className="stw-empty">{TODAY.noActivity}</p>}

          <button type="button" className="stw-add-act" onClick={onOpenActivity}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {a.addAnActivity}
          </button>

          <div className="stw-push" />

          <div className="stw-plans">
            <span className="stw-plans-icon st2d-icon tone-running" aria-hidden="true">
              <ActivityIcon name="other" size={18} />
            </span>
            <div className="stw-plans-text">
              {counted >= goal ? (
                <strong>{TODAY.goalMet}</strong>
              ) : (
                <span>
                  <strong>
                    {count(toGo)} {a.minToGo}.
                  </strong>{' '}
                  {planned > 0 && `${TODAY.plansReach} ${count(withPlans)} ${a.of} ${count(goal)} ${a.min}.`}
                </span>
              )}
              <span className="stw-plans-bar" aria-hidden="true">
                <span style={{ '--pct': percent(withPlans, goal) } as CSSProperties} />
                <span style={{ '--pct': percent(counted, goal) } as CSSProperties} />
              </span>
              {week && (
                <span className="stw-plans-sub">
                  {TODAY.muscleDays}: {week.muscleDays} {a.of} {week.muscleGoal}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}