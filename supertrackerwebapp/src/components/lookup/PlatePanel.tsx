import { useEffect, useState, type ReactNode } from 'react'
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
// While a pop-up is open (pop), the plate shrinks to a preview at the bottom
// and the pop-up drops in above it; the last pop-up stays a moment after
// closing so it can slide out. On the phone layout (phone) it is a card of
// fixed height with no macros (they sit under the search) and no pop-up.

const LEAVE_MS = 250

type Props = {
  plan: Plan
  totals: Amounts | null
  isToday: boolean
  pop: ReactNode
  phone?: boolean
}

export function PlatePanel({ plan, totals, isToday, pop, phone = false }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const [selected, setSelected] = useState<PlateKey | null>(null)
  const [last, setLast] = useState<ReactNode>(null)
  const [leaving, setLeaving] = useState(false)
  const amounts = totals ?? NO_AMOUNTS
  const open = pop !== null

  useEffect(() => {
    if (pop !== null) {
      setLast(pop)
      setLeaving(false)
      return
    }
    setLeaving(true)
    const timer = window.setTimeout(() => {
      setLast(null)
      setLeaving(false)
    }, LEAVE_MS)
    return () => window.clearTimeout(timer)
  }, [pop])

  const groups = plateGroups(plan, amounts, {
    names: { fruit: t.fruits, grain: t.wholeGrains, veg: t.vegetables, prot: t.protein, dairy: t.dairy },
    units: { fruit: h.cups, grain: h.ozEq, veg: h.cups, prot: h.g, dairy: h.cups },
  })
  const met = groups.filter((g) => g.goal > 0 && g.eaten >= g.goal).length
  const shown = pop ?? last

  return (
    <section className={phone ? 'stw-lu-plate st2 is-phone' : 'stw-lu-plate st2'}>
      <header className="stw-lu-plate-head">
        <div className="stw-lu-plate-title">
          <h2>{isToday ? h.plateToday : h.plateDay}</h2>
          <span>{h.plateSub}</span>
        </div>
        <span className="stw-lu-badge">
          {met} {t.of} {groups.length} {h.onTrack}
        </span>
      </header>

      {!phone && <MacroRow plan={plan} totals={amounts} />}

      <div className={open ? 'stw-lu-plate-area is-pop' : 'stw-lu-plate-area'}>
        <PlateArt />
        {!phone && shown !== null && (
          <div className={!open && leaving ? 'stw-pop-wrap is-leaving' : 'stw-pop-wrap'}>{shown}</div>
        )}
        <div className="stw-lu-plate-move">
          <Plate3D groups={groups} selected={selected} onSelect={setSelected} />
        </div>
        <p className="stw-lu-plate-hint">{phone ? LOOKUP.plateHintPhone : LOOKUP.plateHint}</p>
      </div>
    </section>
  )
}