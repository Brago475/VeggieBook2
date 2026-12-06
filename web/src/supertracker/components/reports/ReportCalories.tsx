import { useStrings } from '../../../i18n/useStrings'
import type { Report } from '../../api/reports/reportsApi'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { shortDate, weekdayLetter } from '../../utils/dates'
import { count, servings, tenth } from '../../utils/format'
import { GroupBar } from '../common/GroupBar'

// Calories by day as bars against the goal line, then food group averages.

type Props = {
  report: Report
}

export function ReportCalories({ report }: Props) {
  const r = useStrings(ST_REPORTS)
  const t = useStrings(ST_TRACKER)
  const avg = report.average
  const goal = report.targets.calories
  const top = Math.max(goal, ...report.days.map((d) => d.kcal ?? 0)) * 1.1
  const letters = report.days.length <= 14
  const tg = report.targets

  function servingRow(label: string, have: number, target: number) {
    return (
      <GroupBar
        key={label}
        label={label}
        have={have}
        goal={target}
        met={have >= target}
        text={`${tenth(have)} ${t.of} ${servings(target)} ${t.servings}`}
      />
    )
  }

  return (
    <>
      <section className="st2-plan-section">
        <h2 className="st2-plan-h2">{r.caloriesTitle}</h2>
        <div
          className="st2-rep-chart"
          role="img"
          aria-label={`${r.average} ${count(avg?.kcal ?? 0)} ${t.of} ${count(goal)} ${r.aDay}`}
        >
          <span className="st2-rep-goal" style={{ bottom: `${(goal / top) * 100}%` }} />
          {report.days.map((d) => (
            <span
              key={d.date}
              className={`st2-rep-bar${d.kcal === null ? ' is-empty' : ''}`}
              style={d.kcal === null ? undefined : { height: `${Math.max(2, (d.kcal / top) * 100)}%` }}
              title={`${shortDate(d.date, t.locale)}: ${d.kcal === null ? r.notLogged : `${count(d.kcal)} ${r.cal}`}`}
            />
          ))}
        </div>
        {letters ? (
          <div className="st2-rep-days" aria-hidden="true">
            {report.days.map((d) => (
              <span key={d.date}>{weekdayLetter(d.date, t.locale)}</span>
            ))}
          </div>
        ) : (
          <div className="st2-rep-ends" aria-hidden="true">
            <span>{shortDate(report.from, t.locale)}</span>
            <span>{shortDate(report.to, t.locale)}</span>
          </div>
        )}
        <p className="st2-hint">
          {r.average} {count(avg?.kcal ?? 0)} {t.of} {count(goal)} {r.aDay}. {r.goalLine}
        </p>
      </section>

      {avg && (
        <section className="st2-plan-section">
          <h2 className="st2-plan-h2">{r.groupsTitle}</h2>
          <ul className="st2-grows">
            {servingRow(t.vegetables, avg.vegetables, tg.vegetables)}
            {servingRow(t.fruits, avg.fruits, tg.fruits)}
            {servingRow(t.dairy, avg.dairy, tg.dairy)}
            {servingRow(t.wholeGrains, avg.wholeGrains, tg.wholeGrains)}
            <GroupBar
              label={t.protein}
              have={avg.proteinG}
              goal={tg.proteinG}
              met={avg.proteinG >= tg.proteinG}
              text={`${count(avg.proteinG)} ${t.of} ${tg.proteinG} ${t.grams}`}
            />
            {servingRow(t.healthyFats, avg.healthyFats, tg.healthyFats)}
          </ul>
        </section>
      )}
    </>
  )
}