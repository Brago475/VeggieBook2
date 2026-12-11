import type { CSSProperties } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { ActivityWeek } from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_MOVE } from '../../strings/activity/move'
import { ST_TRACKER } from '../../strings/common/tracker'
import { weekdayLetter } from '../../utils/dates'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/move.css'

// Move card on the Activity screen: the week's counted minutes against the
// goal, active minutes by day (tap a day to show its activities) and three
// week stats, as on the website Today.

type Props = {
  week: ActivityWeek | null
  shown: string
  today: string
  onShow: (date: string) => void
}

const BAR_FULL_MINUTES = 60

export function MoveCard({ week, shown, today, onShow }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const m = useStrings(ST_MOVE)
  const t = useStrings(ST_TRACKER)

  const counted = week?.countedMinutes ?? 0
  const goal = week?.goal ?? 150
  const pct = goal > 0 ? Math.min(100, Math.round((counted / goal) * 100)) : 0
  const days = week?.days ?? []
  const activeDays = days.filter((d) => d.countedMinutes > 0).length
  const toGo = Math.max(0, goal - counted)

  const fullDate = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(t.locale, { weekday: 'long', month: 'short', day: 'numeric' })

  return (
    <section className="st2a-card st2mv" aria-label={m.move}>
      <div className="st2mv-head">
        <span className="st2a-icon st2mv-icon tone-running" aria-hidden="true">
          <ActivityIcon name="running" size={24} />
        </span>
        <div className="st2mv-head-text">
          <span className="st2mv-kicker">{m.move}</span>
          <p className="st2mv-big">
            <strong>{count(counted)}</strong> {a.of} {count(goal)} {m.minThisWeek}
          </p>
        </div>
      </div>

      <div
        className="st2mv-bar"
        role="progressbar"
        aria-label={m.move}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(counted, goal)}
      >
        <span style={{ width: `${pct}%` }} />
      </div>

      <p className="st2mv-label">{m.minutesByDay}</p>
      <ul className="st2mv-days">
        {days.map((d) => {
          const cls = [d.date === today ? 'is-day' : '', d.date === shown ? 'is-shown' : ''].filter(Boolean).join(' ')
          const height = Math.min(100, (d.countedMinutes / BAR_FULL_MINUTES) * 100)
          return (
            <li key={d.date} className={cls || undefined}>
              <button
                type="button"
                className="st2mv-day"
                aria-pressed={d.date === shown}
                aria-label={`${a.show} ${fullDate(d.date)}`}
                onClick={() => onShow(d.date)}
              >
                <span className="st2mv-num">{d.countedMinutes > 0 ? count(d.countedMinutes) : ''}</span>
                <span className="st2mv-track" aria-hidden="true">
                  <span style={{ height: `${height}%` } as CSSProperties} />
                </span>
                <span className="st2mv-letter">{weekdayLetter(d.date, t.locale)}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <dl className="st2mv-stats">
        <div>
          <dt>{m.activeDays}</dt>
          <dd>{activeDays}</dd>
        </div>
        <div>
          <dt>{m.minutes}</dt>
          <dd>{count(counted)}</dd>
        </div>
        <div>
          <dt>{m.toGo}</dt>
          <dd>{count(toGo)}</dd>
        </div>
      </dl>
    </section>
  )
}