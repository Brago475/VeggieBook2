import { useState, type CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Activity, ActivityDay, ActivityEntry } from '../../api/activity/activityApi'
import { useMyActivities } from '../../hooks/activity/useMyActivities'
import { useShellBar, type ShellBar } from '../../hooks/shell/useShellBar'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_TRACKER } from '../../strings/common/tracker'
import { entryDetail } from '../../utils/activityText'
import { longDate, weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { ShellIcon } from '../shell/icons'
import { ActivityIcon } from './ActivityIcon'
import { AddActivityPage } from './AddActivityPage'
import { LogSheet, type LogTarget } from './LogSheet'
import '../../styles/activity/activity.css'

// The Activity screen: the week's counted minutes by day, the account's own
// activity list (+ logs time; Edit order moves or removes), Add an activity,
// and the day's logs with their details. In the app frame the top bar holds
// Back, the title and Edit order; on the website they show at the top.

type Props = {
  date: string
  day: ActivityDay | null
  error: string | null
  onReload: () => void
  onBack: () => void
}

type Sheet = { target: LogTarget; entry?: ActivityEntry } | null

const BAR_MAX = 80
const BAR_FULL_MINUTES = 60

function targetOf(act: Activity): LogTarget {
  return {
    activityId: act.id,
    name: act.name,
    icon: act.icon,
    kind: act.kind,
    intensity: act.intensity,
    unit: act.distanceUnit ?? 'mi',
  }
}

function targetOfEntry(e: ActivityEntry): LogTarget {
  return {
    activityId: e.activityId,
    name: e.name,
    icon: e.icon,
    kind: e.kind,
    intensity: e.intensity,
    unit: e.distanceUnit ?? (e.icon === 'swimming' ? 'laps' : 'mi'),
  }
}

export function ActivityPage({ date, day, error, onReload, onBack }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)
  const my = useMyActivities()
  const [adding, setAdding] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [sheet, setSheet] = useState<Sheet>(null)

  const bar: ShellBar = adding
    ? { title: a.addAnActivity, onBack: () => setAdding(false) }
    : {
        title: a.pageTitle,
        onBack,
        action: { label: ordering ? a.doneOrder : a.editOrder, onClick: () => setOrdering((o) => !o) },
      }
  const inFrame = useShellBar(bar)

  const week = day?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const met = counted >= goal
  const entries = day?.entries ?? []
  const list = my.list ?? []
  const dateText = longDate(date, t.locale)

  const minutesFor = (activityId: number) =>
    entries.filter((e) => e.activityId === activityId).reduce((sum, e) => sum + e.minutes, 0)

  function saved() {
    setSheet(null)
    onReload()
  }

  return (
    <div className="st2a">
      {!inFrame && (
        <header className="st2a-head">
          <button type="button" className="st2a-back" aria-label={a.goBack} onClick={bar.onBack}>
            <ShellIcon name="back" size={22} stroke={2} />
          </button>
          <h1 className="st2a-title">{bar.title}</h1>
          {bar.action && (
            <button type="button" className="st2a-action" onClick={bar.action.onClick}>
              {bar.action.label}
            </button>
          )}
        </header>
      )}

      {adding ? (
        <AddActivityPage
          inList={list.map((x) => x.id)}
          onPick={async (act) => {
            if (!list.some((x) => x.id === act.id)) await my.add(act)
            setAdding(false)
          }}
        />
      ) : error !== null ? (
        <section className="st2-panel">
          <p className="st2-error">{error || a.loadFailed}</p>
          <button type="button" className="st2-guide" onClick={onReload}>
            {a.retry}
          </button>
        </section>
      ) : (
        <>
          <section className="st2a-card">
            <div className="st2a-week-top">
              <strong className="st2a-card-title">{a.thisWeek}</strong>
              <span className="st2a-week-num">
                <strong>{count(counted)}</strong> {a.of} {goal} {a.min}
              </span>
            </div>
            <ul className="st2a-bars">
              {(week?.days ?? []).map((d) => {
                const h = Math.max(4, Math.round(Math.min(1, d.countedMinutes / BAR_FULL_MINUTES) * BAR_MAX))
                const cls = [d.date === date ? 'is-day' : '', d.countedMinutes > 0 ? 'is-done' : ''].join(' ').trim()
                return (
                  <li key={d.date} className={cls}>
                    <span className="st2a-bar-num">{d.countedMinutes > 0 ? count(d.countedMinutes) : ''}</span>
                    <span className="st2a-bar-track">
                      <span className="st2a-bar" style={{ '--h': `${h}px` } as CSSProperties} />
                    </span>
                    <span className="st2a-bar-day">{weekdayLetter(d.date, t.locale)}</span>
                  </li>
                )
              })}
            </ul>
            <p className="st2a-week-left">{met ? a.goalMet : `${count(goal - counted)} ${a.minutesToGo}`}</p>
          </section>

          <h2 className="st2h-section">{a.myActivities}</h2>
          <section className="st2a-card is-list">
            {my.list === null ? (
              <p className="st2a-empty">{my.error !== null ? my.error || a.loadFailed : a.loading}</p>
            ) : list.length === 0 ? (
              <p className="st2a-empty">{a.listEmpty}</p>
            ) : (
              <ul className="st2a-rows">
                {list.map((act, i) => {
                  const mins = minutesFor(act.id)
                  return (
                    <li key={act.id} className="st2a-row">
                      <span className="st2a-icon">
                        <ActivityIcon name={act.icon} />
                      </span>
                      <span className="st2a-row-text">
                        <strong>{act.name}</strong>
                        <span>{mins > 0 ? `${count(mins)} ${a.minLogged}` : a.notLogged}</span>
                      </span>
                      {ordering ? (
                        <span className="st2a-order">
                          <button
                            type="button"
                            className="st2a-mini"
                            aria-label={`${a.moveUp}: ${act.name}`}
                            disabled={i === 0}
                            onClick={() => void my.move(i, -1)}
                          >
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 15l6-6 6 6" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="st2a-mini"
                            aria-label={`${a.moveDown}: ${act.name}`}
                            disabled={i === list.length - 1}
                            onClick={() => void my.move(i, 1)}
                          >
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="st2a-mini is-remove"
                            aria-label={`${a.removeFromList}: ${act.name}`}
                            onClick={() => void my.remove(act.id)}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                              <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="st2a-plus"
                          aria-label={`${a.logTime} ${act.name}`}
                          onClick={() => setSheet({ target: targetOf(act) })}
                        >
                          <ShellIcon name="plus" size={18} stroke={2.6} />
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {!ordering && <p className="st2a-hint">{a.listHint}</p>}

          <button type="button" className="st2a-save" onClick={() => setAdding(true)}>
            <ShellIcon name="plus" size={18} stroke={2.6} />
            {a.addAnActivity}
          </button>

          <h2 className="st2h-section">{a.recent}</h2>
          <section className="st2a-card is-list">
            {entries.length === 0 ? (
              <p className="st2a-empty">{a.nothingLogged}</p>
            ) : (
              <ul className="st2a-rows">
                {[...entries].reverse().map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="st2a-row is-button"
                      aria-label={`${a.changeLog} ${e.name}`}
                      onClick={() => setSheet({ target: targetOfEntry(e), entry: e })}
                    >
                      <span className="st2a-icon">
                        <ActivityIcon name={e.icon} />
                      </span>
                      <span className="st2a-row-text">
                        <strong>{e.name}</strong>
                        <span>{entryDetail(e, a)}</span>
                      </span>
                      <span className="st2a-row-min">
                        {count(e.minutes)} {a.min}
                      </span>
                    </button>
                    {e.note !== '' && <p className="st2a-note">{e.note}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {sheet !== null && (
        <LogSheet
          key={sheet.entry?.id ?? `new-${sheet.target.activityId}`}
          date={date}
          dateText={dateText}
          target={sheet.target}
          entry={sheet.entry}
          onSaved={saved}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  )
}