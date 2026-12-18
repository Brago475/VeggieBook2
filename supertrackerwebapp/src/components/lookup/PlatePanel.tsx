import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import { NO_AMOUNTS, type Amounts } from '@web/supertracker/api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { plateGroups } from '../../utils/plateGroups'
import { GroupCards } from './GroupCards'
import { Plate3D } from './plate/Plate3D'
import type { PlateKey } from './plate/plateShape'
import '../../styles/lookup/platePanel.css'

// Right side of Look up: today's plate in 3D against the plan, filling the
// free height, and a card per group.

type Props = {
  plan: Plan
  totals: Amounts | null
  isToday: boolean
}

export function PlatePanel({ plan, totals, isToday }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [selected, setSelected] = useState<PlateKey | null>(null)
  const amounts = totals ?? NO_AMOUNTS

  const groups = plateGroups(plan, amounts, {
    names: { fruit: t.fruits, grain: t.wholeGrains, veg: t.vegetables, prot: t.protein, dairy: t.dairy },
    units: { fruit: h.cups, grain: h.ozEq, veg: h.cups, prot: h.g, dairy: h.cups },
  })
  const met = groups.filter((g) => g.goal > 0 && g.eaten >= g.goal).length

  return (
    <section className="stw-lu-plate st2">
      <header className="stw-lu-plate-head">
        <div className="stw-lu-plate-title">
          <h2>{isToday ? h.plateToday : h.plateDay}</h2>
          <span>{h.plateSub}</span>
        </div>
        <span className="stw-lu-badge">
          {met} {t.of} {groups.length} {h.onTrack}
        </span>
      </header>
      <Plate3D groups={groups} selected={selected} onSelect={setSelected} />
      <GroupCards groups={groups} />
    </section>
  )
}