import { useStrings } from '../../../i18n/useStrings'
import type { Report } from '../../api/reports/reportsApi'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate } from '../../utils/dates'
import { count } from '../../utils/format'
import { GroupBar } from '../common/GroupBar'

// Activity minutes for each week in the range, against the weekly goal.

type Props = {
  report: Report
}

export function ReportActivity({ report }: Props) {
  const r = useStrings(ST_REPORTS)
  const t = useStrings(ST_TRACKER)

  return (
    <section className="st2-plan-section">
      <h2 className="st2-plan-h2">{r.activityTitle}</h2>
      <ul className="st2-grows">
        {report.weeks.map((w) => (
          <GroupBar
            key={w.weekStart}
            label={`${r.weekOf} ${shortDate(w.weekStart, t.locale)}`}
            have={w.countedMinutes}
            goal={w.goal}
            met={w.countedMinutes >= w.goal}
            text={`${count(w.countedMinutes)} ${r.of} ${w.goal} ${r.min}`}
          />
        ))}
      </ul>
      <p className="st2-hint">
        {r.muscleInRange}: {report.muscleDays}
      </p>
    </section>
  )
}