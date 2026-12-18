import { useState } from 'react'
import { useStrings } from '@web/i18n/useStrings'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import { NO_AMOUNTS, type Amounts } from '@web/supertracker/api/food/foodLogApi'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { ST_TRACKER } from '@web/supertracker/strings/common/tracker'
import { LOOKUP } from '../../strings/lookup'
import { plateGroups } from '../../utils/plateGroups'
import { MacroRow } from './MacroRow'
import { Plate3D } from './plate/Plate3D'
import { PlateArt } from './plate/PlateArt'
import type { PlateKey } from './plate/plateShape'
import '../../styles/lookup/platePanel.css'

// Right side of Look up: calories and macros against the plan, then today's
// plate in 3D over a faint food background, with a short hint under it.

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

      <MacroRow plan={plan} totals={amounts} />

      <div className="stw-lu-plate-area">
        <PlateArt />
        <Plate3D groups={groups} selected={selected} onSelect={setSelected} />
        <p className="stw-lu-plate-hint">{LOOKUP.plateHint}</p>
      </div>
    </section>
  )
}