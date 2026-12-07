import { useState, type CSSProperties } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import {
  countedMinutes,
  finishActivity,
  startActivity,
  type Activity,
  type ActivityDay,
  type ActivityEntry,
} from '@web/supertracker/api/activity/activityApi'
import type { ActivityTypeWeek } from '@web/supertracker/api/activity/activityTypesApi'
import { ActivityIcon } from '@web/supertracker/components/activity/ActivityIcon'
import { AddActivityPage } from '@web/supertracker/components/activity/AddActivityPage'
import { LogSheet, targetOf, targetOfEntry, type LogTarget } from '@web/supertracker/components/activity/LogSheet'
import { useMyActivities } from '@web/supertracker/hooks/activity/useMyActivities'
import { useNow } from '@web/supertracker/hooks/activity/useNow'
import { ST_ACTIVITY } from '@web/supertracker/strings/activity/activity'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import {
  byStatus,
  clock,
  elapsedSeconds,
  entryLine,
  partOfDayAt,
  timedMinutes,
} from '@web/supertracker/utils/activityText'
import { longDate, weekdayLetter } from '@web/supertracker/utils/dates'
import { count } from '@web/supertracker/utils/format'
import { percent } from '@web/supertracker/utils/stages'
import { useActivityTypes } from '../../hooks/useActivityTypes'
import { TODAY } from '../../strings/today'
import { WEEK_TYPES } from '../../strings/todayCards'
import '@web/supertracker/styles/activity/activity.css'
import '@web/supertracker/styles/activity/tones.css'
import '@web/supertracker/styles/home/myday.css'
import '../../styles/today/move.css'
import '../../styles/today/cards.css'

// Move column: the week's counted minutes, minutes by day, three week
// stats, the day's activities (a Now card while one is in progress), Add an
// activity, what the day's plans add, and the week by activity type.
// Logging, editing, Start and Finish all happen here.

type Props = {
  date: string
  today: string
  activity: ActivityDay | null
  error: string | null
  onReload: () => void
}

type Sheet = { target: LogTarget; entry?: ActivityEntry } | null

const BAR_FULL_MINUTES = 60

function typeNote(t: ActivityTypeWeek): string {
  if (t.active) return WEEK_TYPES.inProgress
  if (t.times > 0) return `${t.times} ${t.times === 1 ? WEEK_TYPES.time : WEEK_TYPES.times}`
  if (t.planned) return WEEK_TYPES.planned
  return ''
}

export function MoveColumn({ date, today, activity, error, onReload }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)
  const my = useMyActivities()
  const types = useActivityTypes(date, activity)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const week = activity?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const entries = byStatus(activity?.entries ?? [])
  const active = entries.filter((e) => e.status === 'active')
  const others = entries.filter((e) => e.status !== 'active')
  const now = useNow(active.length > 0)
  const isToday = date === today

  const activeDays = (week?.days ?? []).filter((d) => d.countedMinutes > 0).length
  const toGo = Math.max(0, goal - counted)
  const planned = entries
    .filter((e) => e.status !== 'done')
    .reduce((s, e) => s + countedMinutes(e.intensity, e.minutes), 0)
  const withPlans = counted + planned
  const typeMinutes = (types ?? []).reduce((s, x) => s + x.minutes, 0)

  async function run(action: () => Promise<unknown>) {
    setActionError(null)
    try {
      await action()
      onReload()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '')
    }
  }

  function finish(e: ActivityEntry) {
    void run(() =>
      finishActivity(
        e.id,
        e.startedAt ? timedMinutes(e.startedAt, Date.now()) : undefined,
        e.startedAt ? partOfDayAt(new Date(e.startedAt)) : undefined,
      ),
    )
  }

  // An in-progress log of the type opens as it is; otherwise a new log.
  function openType(act: Activity) {
    const running = entries.find((e) => e.group === act.group && e.status === 'active')
    setSheet(running ? { target: targetOfEntry(running), entry: running } : { target: targetOf(act) })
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
      ) : adding ? (
        <div className="stw-sect stw-adding">
          <div className="stw-sub-head">
            <button type="button" className="stw-back" onClick={() => setAdding(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              {a.goBack}
            </button>
            <strong>{a.addAnActivity}</strong>
          </div>
          <AddActivityPage
            inGroups={(my.list ?? []).map((x) => x.group)}
            onPick={async (act) => {
              const mine = (my.list ?? []).find((x) => x.group === act.group)
              if (!mine) await my.add(act)
              setAdding(false)
              openType(mine ?? act)
            }}
          />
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
            <span>{isToday ? TODAY.todaysActivity : TODAY.dayActivity}</span>
            {entries.length > 0 && (
              <span className="stw-lane-note">
                {entries.filter((e) => e.status === 'done').length} {a.of} {entries.length} {a.doneCount}
              </span>
            )}
          </p>

          {actionError !== null && (
            <p className="st2-error" role="alert">
              {actionError || a.loadFailed}
            </p>
          )}

          {active.map((e) => (
            <div key={e.id} className={`stw-now st2d-icon tone-${e.icon}`}>
              <button
                type="button"
                className="stw-now-open"
                aria-label={`${a.edit} ${e.group}`}
                onClick={() => setSheet({ target: targetOfEntry(e), entry: e })}
              >
                <span className="stw-now-icon" aria-hidden="true">
                  <ActivityIcon name={e.icon} size={26} />
                </span>
                <span className="stw-now-text">
                  <span className="stw-now-kicker">{TODAY.now}</span>
                  <strong className="stw-now-name">{e.group}</strong>
                  <span className="stw-now-line">{entryLine(e, a, t.locale)}</span>
                </span>
              </button>
              <div className="stw-now-side">
                <strong className="stw-now-clock">{e.startedAt ? clock(elapsedSeconds(e.startedAt, now)) : ''}</strong>
                <button type="button" className="stw-now-btn" onClick={() => finish(e)}>
                  {a.finish}
                </button>
              </div>
            </div>
          ))}

          {others.length > 0 && (
            <ul className="stw-acts">
              {others.map((e) => (
                <li key={e.id} className="stw-act">
                  <span className={`stw-act-icon st2d-icon tone-${e.icon}`} aria-hidden="true">
                    <ActivityIcon name={e.icon} size={18} />
                  </span>
                  <button
                    type="button"
                    className="stw-act-main"
                    onClick={() => setSheet({ target: targetOfEntry(e), entry: e })}
                  >
                    <strong>{e.group}</strong>
                    <span className="st2d-row-line">
                      <span className={`st2-dot is-${e.status}`} aria-hidden="true" />
                      <span className="st2d-row-line-text">{entryLine(e, a, t.locale)}</span>
                    </span>
                  </button>
                  {e.status === 'planned' ? (
                    <button type="button" className="stw-act-start" onClick={() => void run(() => startActivity(e.id))}>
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

          <button type="button" className="stw-add-act" onClick={() => setAdding(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {a.addAnActivity}
          </button>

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

          {types !== null && types.length > 0 && (
            <div className="stw-sect">
              <p className="stw-lane-head">
                <span>{WEEK_TYPES.title}</span>
                <span className="stw-lane-note">
                  {count(typeMinutes)} {a.min}
                </span>
              </p>
              <ul className="stw-types">
                {types.map((x) => (
                  <li key={x.group} className="stw-type">
                    <span className={`stw-type-icon st2d-icon tone-${x.icon}`} aria-hidden="true">
                      <ActivityIcon name={x.icon} size={15} />
                    </span>
                    <span className="stw-type-name">{x.group}</span>
                    <span className="stw-type-note">{typeNote(x)}</span>
                    <strong className="stw-type-min">{x.minutes > 0 ? `${count(x.minutes)} ${a.min}` : '\u2013'}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {sheet !== null && (
        <LogSheet
          key={sheet.entry?.id ?? `new-${date}-${sheet.target.activityId}`}
          date={date}
          dateText={longDate(date, t.locale)}
          target={sheet.target}
          entry={sheet.entry}
          onSaved={() => {
            setSheet(null)
            onReload()
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </section>
  )
}