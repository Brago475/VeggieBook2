import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { GroupIcon } from '@web/supertracker/components/common/GroupIcons'
import { servings } from '@web/supertracker/utils/format'
import { GROUP_KEYS } from '@web/supertracker/utils/groups'
import { stage } from '@web/supertracker/utils/stages'
import { TODAY } from '../../strings/today'

// Food group servings as five small tiles.

type Props = {
  plan: Plan
  totals: Amounts
}

const quarter = (v: number) => Math.round(v * 4) / 4

export function PanelGroups({ plan, totals }: Props) {
  const have = GROUP_KEYS.reduce((s, k) => s + Math.min(totals[k], plan.servings[k].min), 0)
  const target = GROUP_KEYS.reduce((s, k) => s + plan.servings[k].min, 0)

  return (
    <section className="stw-block">
      <p className="stw-head">
        <span>{TODAY.groups}</span>
        <span className="stw-head-note">
          {servings(quarter(have))} {TODAY.of} {servings(target)}
        </span>
      </p>
      <ul className="stw-groups">
        {GROUP_KEYS.map((k) => {
          const goal = plan.servings[k].min
          return (
            <li key={k} className="stw-group" data-stage={stage(totals[k], goal, Infinity)}>
              <span className="stw-group-icon" aria-hidden="true">
                <GroupIcon name={k} />
              </span>
              <strong className="stw-group-num">
                {servings(quarter(totals[k]))}/{servings(goal)}
              </strong>
              <span className="stw-group-name">{TODAY.short[k]}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}