import { useStrings } from '../../../i18n/useStrings'
import type { Report } from '../../api/reports/reportsApi'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count, tenth } from '../../utils/format'
import { GroupBar } from '../common/GroupBar'

// Nutrient averages against their targets and limits, then each meal's
// average calories and share of the day.

type Props = {
  report: Report
}

export function ReportNutrients({ report }: Props) {
  const r = useStrings(ST_REPORTS)
  const t = useStrings(ST_TRACKER)
  const avg = report.average
  if (!avg) return null
  const tg = report.targets

  const mealName = (meal: string) =>
    meal in t.meals ? t.meals[meal as keyof typeof t.meals] : t.quickAdded

  return (
    <>
      <section className="st2-plan-section">
        <h2 className="st2-plan-h2">{r.nutrientsTitle}</h2>
        <dl className="st2-summary">
          <div className="st2-summary-row">
            <dt>{r.fiber}</dt>
            <dd>
              {tenth(avg.fiberG)} {t.of} {tg.fiberG} g
            </dd>
          </div>
          <div className="st2-summary-row">
            <dt>{r.potassium}</dt>
            <dd>{count(avg.potassiumMg)} mg</dd>
          </div>
          <div className="st2-summary-row">
            <dt>{r.vitaminC}</dt>
            <dd>{count(avg.vitaminCMg)} mg</dd>
          </div>
          <div className={`st2-summary-row${avg.sodiumMg > tg.sodiumMg ? ' is-over' : ''}`}>
            <dt>{t.sodium}</dt>
            <dd>
              {count(avg.sodiumMg)} / {count(tg.sodiumMg)} mg
            </dd>
          </div>
          <div className={`st2-summary-row${avg.satFatG > tg.saturatedFatG ? ' is-over' : ''}`}>
            <dt>{t.satFat}</dt>
            <dd>
              {tenth(avg.satFatG)} / {tg.saturatedFatG} g
            </dd>
          </div>
          <div className="st2-summary-row">
            <dt>{t.addedSugars}</dt>
            <dd>{tenth(avg.addedSugarG)} g</dd>
          </div>
        </dl>
        <p className="st2-hint">{r.limitNote}</p>
      </section>

      <section className="st2-plan-section">
        <h2 className="st2-plan-h2">{r.mealsTitle}</h2>
        <ul className="st2-grows">
          {report.meals.map((m) => (
            <GroupBar
              key={m.meal}
              label={mealName(m.meal)}
              have={m.share}
              goal={100}
              met={false}
              text={`${count(m.kcal)} ${r.cal}, ${m.share}%`}
            />
          ))}
        </ul>
      </section>
    </>
  )
}