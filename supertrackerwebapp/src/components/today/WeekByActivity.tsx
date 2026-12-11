import { useStrings } from '@web/i18n/useStrings'
import type { ActivityTypeWeek } from '@web/supertracker/api/activity/activityTypesApi'
import { ActivityIcon } from '@web/supertracker/components/activity/ActivityIcon'
import { ST_ACTIVITY } from '@web/supertracker/strings/activity/activity'
import { count } from '@web/supertracker/utils/format'
import { WEEK_TYPES } from '../../strings/todayCards'
import '../../styles/today/weekTypes.css'

// This week by activity: real minutes and times per type, a bar split by
// type color, and one thin bar per type.

type Props = { types: ActivityTypeWeek[] }

function timesText(n: number): string {
  return `${n} ${n === 1 ? WEEK_TYPES.time : WEEK_TYPES.times}`
}

function typeNote(t: ActivityTypeWeek): string {
  if (t.active) return WEEK_TYPES.inProgress
  if (t.times > 0) return timesText(t.times)
  if (t.planned) return WEEK_TYPES.planned
  return ''
}

export function WeekByActivity({ types }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const total = types.reduce((s, x) => s + x.minutes, 0)
  const times = types.reduce((s, x) => s + x.times, 0)
  const top = Math.max(1, ...types.map((x) => x.minutes))
  const withMinutes = types.filter((x) => x.minutes > 0)

  return (
    <section className="stw-wk">
      <p className="stw-lane-head">
        <span>{WEEK_TYPES.title}</span>
        <span className="stw-lane-note">
          <strong>{count(total)}</strong> {a.min}, {timesText(times)}
        </span>
      </p>

      {total > 0 && (
        <span className="stw-mix" aria-hidden="true">
          {withMinutes.map((x) => (
            <span
              key={x.group}
              className={`stw-mix-seg st2d-icon tone-${x.icon}`}
              style={{ width: `${(x.minutes / total) * 100}%` }}
            />
          ))}
        </span>
      )}

      <ul className="stw-types">
        {types.map((x) => (
          <li key={x.group} className="stw-type">
            <span className={`stw-type-icon st2d-icon tone-${x.icon}`} aria-hidden="true">
              <ActivityIcon name={x.icon} size={15} />
            </span>
            <span className="stw-type-name">
              <strong>{x.group}</strong>
              <span className="stw-type-note">{typeNote(x)}</span>
            </span>
            <strong className="stw-type-min">{x.minutes > 0 ? `${count(x.minutes)} ${a.min}` : '\u2013'}</strong>
            <span className="stw-type-bar" aria-hidden="true">
              {x.minutes > 0 && (
                <span
                  className={`stw-type-fill st2d-icon tone-${x.icon}`}
                  style={{ width: `${(x.minutes / top) * 100}%` }}
                />
              )}
            </span>
          </li>
        ))}
      </ul>

      {total > 0 && <p className="stw-wk-note">{WEEK_TYPES.realMinutes}</p>}
    </section>
  )
}