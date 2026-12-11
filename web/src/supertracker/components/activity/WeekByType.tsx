import { useStrings } from '../../../i18n/useStrings'
import type { ActivityTypeWeek } from '../../api/activity/activityTypesApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_WEEK_BY_TYPE } from '../../strings/activity/weekByType'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import '../../styles/activity/byType.css'

// This week by activity: each type done or planned this week, how many
// times and its minutes. Hidden until there is something to show.

type Props = {
  types: ActivityTypeWeek[] | null
}

export function WeekByType({ types }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const w = useStrings(ST_WEEK_BY_TYPE)

  if (types === null || types.length === 0) return null

  const total = types.reduce((sum, x) => sum + x.minutes, 0)

  function note(x: ActivityTypeWeek): string {
    if (x.active) return w.inProgress
    if (x.times > 0) return `${x.times} ${x.times === 1 ? w.time : w.times}`
    if (x.planned) return w.planned
    return ''
  }

  return (
    <section className="st2a-card" aria-label={w.title}>
      <div className="st2a-week-top">
        <strong className="st2a-card-title">{w.title}</strong>
        <span className="st2bt-total">
          {count(total)} {a.min}
        </span>
      </div>
      <ul className="st2bt-list">
        {types.map((x) => (
          <li key={x.group} className="st2bt-row">
            <span className={`st2a-icon st2bt-icon tone-${x.icon}`} aria-hidden="true">
              <ActivityIcon name={x.icon} size={15} />
            </span>
            <span className="st2bt-name">{x.group}</span>
            <span className="st2bt-note">{note(x)}</span>
            <strong className="st2bt-min">{x.minutes > 0 ? `${count(x.minutes)} ${a.min}` : '\u2013'}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}