import { useStrings } from '../../../i18n/useStrings'
import type { ActivityTypeWeek } from '../../api/activity/activityTypesApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_WEEK_BY_TYPE } from '../../strings/activity/weekByType'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/byType.css'

// This week by activity: the week's real minutes and times, a bar split by
// type color, and one row per type with its own thin bar. Hidden until there
// is something to show.

type Props = {
  types: ActivityTypeWeek[] | null
}

export function WeekByType({ types }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const w = useStrings(ST_WEEK_BY_TYPE)

  if (types === null || types.length === 0) return null

  const total = types.reduce((sum, x) => sum + x.minutes, 0)
  const times = types.reduce((sum, x) => sum + x.times, 0)
  const top = Math.max(1, ...types.map((x) => x.minutes))

  function timesText(n: number): string {
    return `${n} ${n === 1 ? w.time : w.times}`
  }

  function note(x: ActivityTypeWeek): string {
    if (x.active) return w.inProgress
    if (x.times > 0) return timesText(x.times)
    if (x.planned) return w.planned
    return ''
  }

  return (
    <section className="st2a-card st2bt" aria-label={w.title}>
      <div className="st2a-week-top">
        <strong className="st2a-card-title">{w.title}</strong>
        <span className="st2bt-total">
          <strong>{count(total)}</strong> {a.min}, {timesText(times)}
        </span>
      </div>

      {total > 0 && (
        <span className="st2bt-mix" aria-hidden="true">
          {types
            .filter((x) => x.minutes > 0)
            .map((x) => (
              <span
                key={x.group}
                className={`st2a-icon st2bt-seg tone-${x.icon}`}
                style={{ width: `${(x.minutes / total) * 100}%` }}
              />
            ))}
        </span>
      )}

      <ul className="st2bt-list">
        {types.map((x) => (
          <li key={x.group} className="st2bt-row">
            <span className={`st2a-icon st2bt-icon tone-${x.icon}`} aria-hidden="true">
              <ActivityIcon name={x.icon} size={15} />
            </span>
            <span className="st2bt-name">
              <strong>{x.group}</strong>
              <span className="st2bt-note">{note(x)}</span>
            </span>
            <strong className="st2bt-min">{x.minutes > 0 ? `${count(x.minutes)} ${a.min}` : '\u2013'}</strong>
            <span className="st2bt-bar" aria-hidden="true">
              {x.minutes > 0 && (
                <span
                  className={`st2a-icon st2bt-fill tone-${x.icon}`}
                  style={{ width: `${(x.minutes / top) * 100}%` }}
                />
              )}
            </span>
          </li>
        ))}
      </ul>

      {total > 0 && <p className="st2bt-foot">{w.realMinutes}</p>}
    </section>
  )
}