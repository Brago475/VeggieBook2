import { useState, type CSSProperties, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { saveComboFromMeal, type Combo } from '../../api/food/combosApi'
import type { Meal } from '../../api/food/foodLogApi'
import type { FoodTarget } from '../../api/food/foodTarget'
import { useCombos } from '../../hooks/food/useCombos'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_COMBOS } from '../../strings/food/combos'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { count } from '../../utils/format'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'
import '../../styles/lookup/pastCombos.css'

// Combos pop-up as a slideshow: one combo at a time on a card with a color
// "photo" and its foods, the next combo peeking on the right, and arrows
// and dots below. New combo saves the chosen meal on the day shown.

const PALETTE: [string, string][] = [
  ['#3f8f24', '#9fcf5a'],
  ['#c8650c', '#f3b46e'],
  ['#5b3f95', '#a993d8'],
  ['#2f7fc4', '#8fc4ef'],
  ['#d63a2f', '#f2909f'],
]
const MAX_DOTS = 12
const MAX_TAGS = 4

type Props = {
  date: string
  dayName: string
  meal: Meal
  target: FoodTarget
  onMeal: (meal: Meal) => void
  onAdded: (message: string) => void
  onClose: () => void
}

function colors(i: number): CSSProperties {
  const [c1, c2] = PALETTE[i % PALETTE.length]
  return { '--c1': c1, '--c2': c2 } as CSSProperties
}

export function CombosPop({ date, dayName, meal, target, onMeal, onAdded, onClose }: Props) {
  const c = useStrings(ST_COMBOS)
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)
  const combos = useCombos()
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const list = combos.combos
  const n = list.length
  const at = n === 0 ? 0 : Math.min(index, n - 1)
  const combo: Combo | undefined = list[at]
  const next: Combo | undefined = n > 1 ? list[(at + 1) % n] : undefined
  const mealName = t.meals[meal].toLowerCase()

  function go(i: number) {
    setConfirm(false)
    setError(null)
    setIndex(((i % n) + n) % n)
  }

  async function add(item: Combo) {
    setBusy(true)
    setError(null)
    try {
      await target.addCombo(item.id, date, meal)
      onAdded(`${c.comboAdded}: ${item.name}, ${L.foodsCount(item.itemCount)} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  async function remove(item: Combo) {
    if (!confirm) {
      setConfirm(true)
      return
    }
    setBusy(true)
    try {
      await combos.remove(item.id)
      setConfirm(false)
      setIndex(0)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (name.trim() === '') {
      setError(L.comboNameNeeded)
      return
    }
    setBusy(true)
    setError(null)
    try {
      await saveComboFromMeal(date, meal, name.trim())
      await combos.reload()
      setCreating(false)
      setName('')
      setIndex(n)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  const newButton = !creating ? (
    <button
      type="button"
      className="st2-lp-create st2-cb-new"
      onClick={() => {
        setError(null)
        setCreating(true)
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      {L.newCombo}
    </button>
  ) : undefined

  return (
    <PopShell option="combos" title={h.options.combos} sub={L.combosSub} extra={newButton} onClose={onClose}>
      <div className="st2-lp-tools">
        <div className="st2-lp-bar">
          <span className="st2-pop-label">{L.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="st2-lp-body st2-cb-body">
        {error !== null && <p className="st2-pop-error">{error}</p>}

        {creating ? (
          <form className="st2-cb-form" onSubmit={(e) => void save(e)} noValidate>
            <label htmlFor="st2-cb-name">{L.comboName}</label>
            <input
              id="st2-cb-name"
              className="st2-mf-input"
              value={name}
              placeholder={L.comboNameHint}
              autoFocus
              onChange={(e) => setName(e.target.value)}
            />
            <p>{L.saveMealAsCombo(mealName, dayName)}</p>
            <div className="st2-cb-form-actions">
              <button type="button" className="st2-mf-cancel" onClick={() => setCreating(false)}>
                {L.cancel}
              </button>
              <button type="submit" className="st2-mf-save" disabled={busy}>
                {busy ? L.saving : L.save}
              </button>
            </div>
          </form>
        ) : combos.error !== null ? (
          <p className="st2-lp-note">{combos.error}</p>
        ) : !combo ? (
          <div className="st2-lp-empty">
            <p>{L.combosEmpty}</p>
            <button type="button" className="st2-lp-create" onClick={() => setCreating(true)}>
              {L.newCombo}
            </button>
          </div>
        ) : (
          <>
            <div className="st2-cb-stage">
              <div key={combo.id} className="st2-cb-card">
                <div className="st2-cb-photo" style={colors(at)}>
                  <span className="st2-cb-badge">{L.comboOf(at + 1, n)}</span>
                  <span className="st2-cb-tags">
                    {combo.items.slice(0, MAX_TAGS).map((item, i) => (
                      <span key={i}>{item}</span>
                    ))}
                  </span>
                </div>
                <div className="st2-cb-info">
                  <strong className="st2-cb-name">{combo.name}</strong>
                  <span className="st2-cb-sub">{L.together(combo.itemCount, count(combo.kcal))}</span>
                  <ul className="st2-cb-items">
                    {combo.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                  <div className="st2-cb-actions">
                    <button type="button" className="st2-cb-add" disabled={busy} onClick={() => void add(combo)}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      {L.addAll(mealName)}
                    </button>
                    <button type="button" className="st2-mf-remove" disabled={busy} onClick={() => void remove(combo)}>
                      {confirm ? L.removeConfirm : L.removeShort}
                    </button>
                  </div>
                </div>
              </div>
              {next && (
                <button type="button" className="st2-cb-peek" style={colors(at + 1)} onClick={() => go(at + 1)}>
                  <span>{L.nextLabel}</span>
                  <strong>{next.name}</strong>
                </button>
              )}
            </div>

            {n > 1 && (
              <div className="st2-cb-nav">
                <button type="button" className="st2-cb-arrow" aria-label={L.prevCombo} onClick={() => go(at - 1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <span className="st2-cb-dots">
                  {list.slice(0, MAX_DOTS).map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      className={i === at ? 'is-on' : undefined}
                      aria-label={L.comboOf(i + 1, n)}
                      aria-current={i === at}
                      onClick={() => go(i)}
                    />
                  ))}
                </span>
                <button type="button" className="st2-cb-arrow" aria-label={L.nextCombo} onClick={() => go(at + 1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PopShell>
  )
}