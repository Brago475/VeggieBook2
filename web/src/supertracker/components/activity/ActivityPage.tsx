import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  deleteActivity,
  finishActivity,
  startActivity,
  type Activity,
  type ActivityDay,
  type ActivityEntry,
} from '../../api/activity/activityApi'
import { useActivityDay } from '../../hooks/activity/useActivityDay'
import { useMyActivities } from '../../hooks/activity/useMyActivities'
import { useNow } from '../../hooks/activity/useNow'
import { useWeekByType } from '../../hooks/activity/useWeekByType'
import { useShellBar, type ShellBar } from '../../hooks/shell/useShellBar'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_TRACKER } from '../../strings/common/tracker'
import { byStatus, clock, elapsedSeconds, partOfDayAt, timedMinutes, variantLabel } from '../../utils/activityText'
import { weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { WeighInReminder } from '../home/WeighInReminder'
import { ShellIcon } from '../shell/icons'
import { ActivityIcon } from './ActivityIcon'
import { AddActivityPage } from './AddActivityPage'
import { LogSheet, targetOf, targetOfEntry, type LogTarget } from './LogSheet'
import { TodayList } from './TodayList'
import { WeekByType } from './WeekByType'
import '../../styles/activity/activity.css'
import '../../styles/activity/week.css'
import '../../styles/activity/tones.css'

// The Activity screen: the weekly weigh-in reminder when due, the week's
// counted minutes (its dates, a thin bar and a button per day), the week by
// activity type, the logs of the day shown (Start, Finish, Edit, Delete),
// and My activities as tiles in their type's color that open the log sheet
// for that day. Tapping a day in the week shows that day's logs; it starts
// on the day picked on Home. The starters always show first; Edit arranges
// or removes the account's own activities only. Everything shown comes from
// the account's own logs and list. In the app frame the top bar holds Back
// and the title; on the website they show at the top.

type Props = {
  date: string
  day: ActivityDay | null
  error: string | null
  weighInDue?: boolean
  onWeighIn?: () => void
  onReload: () => void
  onBack: () => void
}

type Sheet = { target: LogTarget; entry?: ActivityEntry } | null

// One tile per type, in list order.
function oneEachType(list: Activity[]): Activity[] {
  const seen = new Set<string>()
  return list.filter((act) => {
    if (seen.has(act.group)) return false
    seen.add(act.group)
    return true
  })
}

// yyyy-MM-dd as a local date.
function localDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Today on this device as yyyy-MM-dd.
function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function ActivityPage({ date, day, error, weighInDue = false, onWeighIn, onReload, onBack }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)
  const my = useMyActivities()
  const [adding, setAdding] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  // The day whose logs show; back to Home's day when that changes.
  const [shown, setShown] = useState(date)
  const [base, setBase] = useState(date)
  if (base !== date) {
    setBase(date)
    setShown(date)
  }
  const other = useActivityDay(shown)
  const shownDay = shown === date ? day : other.day
  const types = useWeekByType(date, day)

  const bar: ShellBar = adding
    ? { title: a.addAnActivity, onBack: () => setAdding(false) }
    : { title: a.pageTitle, onBack }
  const inFrame = useShellBar(bar)

  const entries = shownDay?.entries ?? []
  const now = useNow(entries.some((e) => e.status === 'active'))
  const week = day?.week ?? null
  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const met = counted >= goal
  const pct = goal > 0 ? Math.min(100, Math.round((counted / goal) * 100)) : 0
  const fullList = my.list ?? []
  const ownList = fullList.filter((x) => !x.fixed)
  const editing = ordering && ownList.length > 0
  const tiles = oneEachType(fullList)

  const short = (iso: string) => localDate(iso).toLocaleDateString(t.locale, { month: 'short', day: 'numeric' })
  const full = (iso: string) =>
    localDate(iso).toLocaleDateString(t.locale, { weekday: 'long', month: 'short', day: 'numeric' })
  const isToday = shown === todayIso()
  const listTitle = isToday ? a.today : full(shown)
  const dateText = isToday ? `${a.today}, ${full(shown)}` : full(shown)
  const range = week ? `${short(week.start)} ${a.to} ${short(week.end)}` : ''

  function reloadAll() {
    onReload()
    void other.reload()
  }

  async function run(action: () => Promise<unknown>) {
    setActionError(null)
    try {
      await action()
      reloadAll()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : '')
    }
  }

  // An in-progress log of the type opens as it is; otherwise a new log.
  function openType(act: Activity) {
    const running = entries.find((e) => e.group === act.group && e.status === 'active')
    setSheet(running ? { target: targetOfEntry(running), entry: running } : { target: targetOf(act) })
  }

  function tileStatus(act: Activity): { text: string; on: boolean } {
    const own = entries.filter((e) => e.group === act.group)
    const running = own.find((e) => e.status === 'active')
    if (running?.startedAt) return { text: `${a.inProgress}, ${clock(elapsedSeconds(running.startedAt, now))}`, on: true }
    const doneMinutes = own.filter((e) => e.status === 'done').reduce((sum, e) => sum + e.minutes, 0)
    if (doneMinutes > 0) return { text: `${isToday ? a.doneToday : a.done}, ${count(doneMinutes)} ${a.min}`, on: true }
    const planned = own.find((e) => e.status === 'planned')
    if (planned) {
      return { text: planned.partOfDay ? `${a.notStarted}, ${a.partsOfDay[planned.partOfDay]}` : a.notStarted, on: false }
    }
    return { text: a.tapToLog, on: false }
  }

  function saved() {
    setSheet(null)
    reloadAll()
  }

  return (
    <div className="st2a">
      {!inFrame && (
        <header className="st2a-head">
          <button type="button" className="st2a-back" aria-label={a.goBack} onClick={bar.onBack}>
            <ShellIcon name="back" size={22} stroke={2} />
          </button>
          <h1 className="st2a-title">{bar.title}</h1>
        </header>
      )}

      {adding ? (
        <AddActivityPage
          inGroups={fullList.map((x) => x.group)}
          onPick={async (act) => {
            const mine = fullList.find((x) => x.group === act.group)
            if (!mine) await my.add(act)
            setAdding(false)
            openType(mine ?? act)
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
          {weighInDue && onWeighIn && <WeighInReminder onWeighIn={onWeighIn} />}

          <section className="st2a-card">
            <div className="st2a-week-top">
              <span className="st2a-week-title">
                <strong className="st2a-card-title">{a.thisWeek}</strong>
                {range !== '' && <span className="st2a-week-range">{range}</span>}
              </span>
              <span className="st2a-week-num">
                <strong>{count(counted)}</strong> {a.of} {goal} {a.min}
              </span>
            </div>
            <div
              className="st2a-meter"
              role="progressbar"
              aria-label={a.thisWeek}
              aria-valuemin={0}
              aria-valuemax={goal}
              aria-valuenow={Math.min(counted, goal)}
            >
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="st2a-week-left">{met ? a.goalMet : `${count(goal - counted)} ${a.minToGo}`}</p>
            <ul className="st2a-days">
              {(week?.days ?? []).map((d) => {
                const done = d.minutes > 0
                const cls = [d.date === todayIso() ? 'is-day' : '', done ? 'is-done' : '', d.date === shown ? 'is-shown' : '']
                  .filter(Boolean)
                  .join(' ')
                return (
                  <li key={d.date} className={cls}>
                    <button
                      type="button"
                      className="st2a-day-btn"
                      aria-pressed={d.date === shown}
                      aria-label={`${a.show} ${full(d.date)}`}
                      onClick={() => setShown(d.date)}
                    >
                      <span className="st2a-day-letter">{weekdayLetter(d.date, t.locale)}</span>
                      <span className="st2a-day-mark">
                        {done && (
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12l5 5 9-10" />
                          </svg>
                        )}
                      </span>
                      <span className="st2a-day-min">{done ? `${count(d.minutes)} ${a.min}` : ''}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <WeekByType types={types} />

          {actionError !== null && (
            <p className="st2-error" role="alert">
              {actionError || a.loadFailed}
            </p>
          )}

          <TodayList
            title={listTitle}
            emptyText={isToday ? a.nothingToday : a.nothingThisDay}
            entries={byStatus(entries)}
            now={now}
            locale={t.locale}
            onOpen={(e) => setSheet({ target: targetOfEntry(e), entry: e })}
            onStart={(e) => void run(() => startActivity(e.id))}
            onFinish={(e) =>
              void run(() =>
                finishActivity(
                  e.id,
                  e.startedAt ? timedMinutes(e.startedAt, Date.now()) : undefined,
                  e.startedAt ? partOfDayAt(new Date(e.startedAt)) : undefined,
                ),
              )
            }
            onDelete={(e) => void run(() => deleteActivity(e.id))}
          />

          <div className="st2a-section-head">
            <h2 className="st2a-section-title">{a.myActivities}</h2>
            {ownList.length > 0 && (
              <button type="button" className="st2a-edit" onClick={() => setOrdering((o) => !o)}>
                {editing ? a.doneOrder : a.editList}
              </button>
            )}
          </div>

          {my.list === null ? (
            <p className="st2a-empty">{my.error !== null ? my.error || a.loadFailed : a.loading}</p>
          ) : editing ? (
            <section className="st2a-card is-list">
              <ul className="st2a-rows">
                {ownList.map((act, i) => (
                  <li key={act.id} className="st2a-row">
                    <span className={`st2a-icon is-sm tone-${act.icon}`} aria-hidden="true">
                      <ActivityIcon name={act.icon} size={18} />
                    </span>
                    <span className="st2a-row-text">
                      <strong>{act.group}</strong>
                      <span>{variantLabel(act.variant, a)}</span>
                    </span>
                    <span className="st2a-order">
                      <button
                        type="button"
                        className="st2a-mini"
                        aria-label={`${a.moveUp}: ${act.group}`}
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
                        aria-label={`${a.moveDown}: ${act.group}`}
                        disabled={i === ownList.length - 1}
                        onClick={() => void my.move(i, 1)}
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="st2a-mini is-remove"
                        aria-label={`${a.removeFromList}: ${act.group}`}
                        onClick={() => void my.remove(act.id)}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <ul className="st2a-grid">
              {tiles.map((act) => {
                const s = tileStatus(act)
                return (
                  <li key={act.id}>
                    <button type="button" className={`st2a-mine${s.on ? ' is-on' : ''}`} onClick={() => openType(act)}>
                      <span className={`st2a-icon is-sm tone-${act.icon}`} aria-hidden="true">
                        <ActivityIcon name={act.icon} size={18} />
                      </span>
                      <span className="st2a-mine-name">{act.group}</span>
                      <span className="st2a-mine-status">{s.text}</span>
                    </button>
                  </li>
                )
              })}
              <li>
                <button type="button" className="st2a-mine is-add" onClick={() => setAdding(true)}>
                  <ShellIcon name="plus" size={20} stroke={2.4} />
                  <span className="st2a-mine-name">{a.addAnActivity}</span>
                </button>
              </li>
            </ul>
          )}
        </>
      )}

      {sheet !== null && (
        <LogSheet
          key={sheet.entry?.id ?? `new-${shown}-${sheet.target.activityId}`}
          date={shown}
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