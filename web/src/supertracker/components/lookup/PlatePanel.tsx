import { useEffect, useState, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Plan } from '../../api/common/superTrackerApi'
import { NO_AMOUNTS, type Amounts } from '../../api/food/foodLogApi'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { plateGroups } from '../../utils/plateGroups'
import { MacroRow } from './MacroRow'
import { Plate3D } from './Plate3D'
import { PlateArt } from './PlateArt'
import type { PlateKey } from './plateShape'
import '../../styles/lookup/platePanel.css'

// Today's plate panel: calories and macros against the plan, then the plate
// in 3D over a faint food background, with a short hint under it. While a
// pop-up is open (pop), the plate shrinks to a preview at the bottom and the
// pop-up drops in above it; the last pop-up stays a moment after closing so
// it can slide out. On the phone layout (phone) it is a card of fixed height
// with no macros (they sit under the search) and no pop-up.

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
  const L = useStrings(ST_LOOKUP)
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
    <section className={phone ? 'st2-lu-plate st2 is-phone' : 'st2-lu-plate st2'}>
      <header className="st2-lu-plate-head">
        <div className="st2-lu-plate-title">
          <h2>{isToday ? h.plateToday : h.plateDay}</h2>
          <span>{h.plateSub}</span>
        </div>
        <span className="st2-lu-badge">
          {met} {t.of} {groups.length} {h.onTrack}
        </span>
      </header>

      {!phone && <MacroRow plan={plan} totals={amounts} />}

      <div className={open ? 'st2-lu-plate-area is-pop' : 'st2-lu-plate-area'}>
        <PlateArt />
        {!phone && shown !== null && (
          <div className={!open && leaving ? 'st2-pop-wrap is-leaving' : 'st2-pop-wrap'}>{shown}</div>
        )}
        <div className="st2-lu-plate-move">
          <Plate3D groups={groups} selected={selected} onSelect={setSelected} />
        </div>
        <p className="st2-lu-plate-hint">{phone ? L.plateHintPhone : L.plateHint}</p>
      </div>
    </section>
  )
}