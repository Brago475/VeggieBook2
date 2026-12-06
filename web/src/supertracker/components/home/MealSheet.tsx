import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Amounts, DayEntry } from '../../api/food/foodLogApi'
import { ST_COMBOS } from '../../strings/food/combos'
import { ST_TRACKER } from '../../strings/common/tracker'
import { count, tenth } from '../../utils/format'
import { GROUP_KEYS } from '../../utils/groups'
import { BottomSheet } from '../common/BottomSheet'

// One meal in a sheet: calories, protein, carbs and saturated fat, the food
// groups it counts toward, its foods with Edit and Remove, Add food, Copy
// meal and Save as combo.

type Props = {
  title: string
  sub: string
  entries: DayEntry[]
  notice?: string | null
  onClose: () => void
  onAdd?: () => void
  onCopy?: () => void
  copying?: boolean
  onSaveCombo?: (name: string) => Promise<void>
  onRemove: (id: number) => void
  onEdit: (entry: DayEntry) => void
}

export function MealSheet({
  title,
  sub,
  entries,
  notice,
  onClose,
  onAdd,
  onCopy,
  copying,
  onSaveCombo,
  onRemove,
  onEdit,
}: Props) {
  const t = useStrings(ST_TRACKER)
  const c = useStrings(ST_COMBOS)
  const [menu, setMenu] = useState<number | null>(null)
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const sum = (key: keyof Amounts) => entries.reduce((s, e) => s + e.amounts[key], 0)
  const groupText = (a: Amounts) =>
    GROUP_KEYS.filter((k) => a[k] > 0)
      .map((k) => `${t[k]} ${tenth(a[k])}`)
      .join(', ')
  const groups = groupText({
    ...entries[0]?.amounts,
    ...Object.fromEntries(GROUP_KEYS.map((k) => [k, sum(k)])),
  } as Amounts)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!onSaveCombo || name.trim() === '') return
    setSaving(true)
    setMessage(null)
    try {
      await onSaveCombo(name.trim())
      setMessage(`${c.saved}: ${name.trim()}`)
      setNaming(false)
      setName('')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet title={title} sub={sub} closeLabel={t.close} onClose={onClose}>
      <dl className="st2h-strip">
        <div>
          <dd>{count(sum('kcal'))}</dd>
          <dt>{t.stripCal}</dt>
        </div>
        <div>
          <dd>
            {count(sum('proteinG'))} {t.grams}
          </dd>
          <dt>{t.stripProtein}</dt>
        </div>
        <div>
          <dd>
            {count(sum('carbsG'))} {t.grams}
          </dd>
          <dt>{t.stripCarbs}</dt>
        </div>
        <div>
          <dd>
            {tenth(sum('satFatG'))} {t.grams}
          </dd>
          <dt>{t.stripSat}</dt>
        </div>
      </dl>

      {groups !== '' && (
        <p className="st2h-counts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-5 6-5 0 3-2 5-6 5z" />
          </svg>
          <span>
            {t.countsToward}: {groups}
          </span>
        </p>
      )}

      {notice != null && (
        <p className="st2-hint" role="status">
          {notice}
        </p>
      )}

      {entries.length === 0 ? (
        <p className="st2h-empty">
          {t.nothingFor} {title.toLowerCase()} {t.yet}
        </p>
      ) : (
        <ul className="st2h-items">
          {entries.map((e) => {
            const g = groupText(e.amounts)
            return (
              <li key={e.id} className="st2h-item">
                <div className="st2h-item-row">
                  <span className="st2h-item-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10" />
                    </svg>
                  </span>
                  <div className="st2h-item-text">
                    <strong>{e.name}</strong>
                    <span>
                      {tenth(e.quantity)} {e.portion}
                      {g !== '' ? `, ${g}` : ''}
                    </span>
                  </div>
                  <span className="st2h-item-kcal">{count(e.amounts.kcal)}</span>
                  <button
                    type="button"
                    className="st2h-item-more"
                    aria-label={`${t.editOrRemove} ${e.name}`}
                    aria-expanded={menu === e.id}
                    onClick={() => setMenu(menu === e.id ? null : e.id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="5" cy="12" r="1.4" />
                      <circle cx="12" cy="12" r="1.4" />
                      <circle cx="19" cy="12" r="1.4" />
                    </svg>
                  </button>
                </div>
                {menu === e.id && (
                  <div className="st2h-item-actions">
                    <button type="button" className="st2-chip is-on" onClick={() => onEdit(e)}>
                      {t.edit}
                    </button>
                    <button
                      type="button"
                      className="st2-chip"
                      onClick={() => {
                        setMenu(null)
                        onRemove(e.id)
                      }}
                    >
                      {t.remove}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {(onAdd || onCopy) && (
        <div className="st2h-actions">
          {onAdd && (
            <button type="button" className="st2h-add" onClick={onAdd}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              {t.addFood}
            </button>
          )}
          {onCopy && (
            <button type="button" className="st2h-copy" onClick={onCopy} disabled={copying}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="8" y="8" width="12" height="12" rx="2" />
                <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
              </svg>
              {copying ? t.copying : t.copyMeal}
            </button>
          )}
        </div>
      )}

      {onAdd && (
        <p className="st2h-hint">
          {t.addOpens} {title}
        </p>
      )}

      {onSaveCombo && entries.length > 0 && (
        <div className="st2h-combo">
          {naming ? (
            <form className="st2-combo-form" onSubmit={save}>
              <label className="visually-hidden" htmlFor={`st2h-combo-${title}`}>
                {c.comboName}
              </label>
              <input
                id={`st2h-combo-${title}`}
                className="st2-input"
                maxLength={60}
                placeholder={c.namePlaceholder}
                value={name}
                onChange={(ev) => setName(ev.target.value)}
                autoFocus
              />
              <button type="submit" className="st2-chip is-on" disabled={saving || name.trim() === ''}>
                {saving ? c.saving : c.save}
              </button>
              <button type="button" className="st2-chip" onClick={() => setNaming(false)}>
                {c.cancel}
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="st2h-link"
              onClick={() => {
                setNaming(true)
                setMessage(null)
              }}
            >
              {c.saveAsCombo}
            </button>
          )}
          {message !== null && (
            <p className="st2-hint" role="status">
              {message}
            </p>
          )}
        </div>
      )}
    </BottomSheet>
  )
}