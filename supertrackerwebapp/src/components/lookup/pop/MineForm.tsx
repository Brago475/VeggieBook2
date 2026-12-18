import { useState, type FormEvent } from 'react'
import type { CustomFood, CustomFoodInput } from '@web/supertracker/api/food/customFoodsApi'
import { LOOKUP } from '../../../strings/lookup'
import '../../../styles/lookup/mineForm.css'

// Create or edit one of the account's own foods inside the My foods pop-up.
// Name, serving and calories are required; the other numbers default to 0
// and the serving weight is optional. Remove (edit only) needs a second
// click.

type NumKey = Exclude<keyof CustomFoodInput, 'name' | 'serving' | 'servingGrams'>
type Values = Record<keyof CustomFoodInput, string>

const NUTRIENTS: NumKey[] = ['kcal', 'proteinG', 'satFatG', 'sodiumMg', 'addedSugarG', 'fiberG']
const GROUPS: NumKey[] = ['vegetables', 'fruits', 'dairy', 'wholeGrains', 'healthyFats']

type Props = {
  initial: CustomFood | null
  onSave: (input: CustomFoodInput) => Promise<void>
  onCancel: () => void
  onRemove?: () => Promise<void>
}

function start(food: CustomFood | null): Values {
  const num = (n: number) => (food ? String(n) : '')
  return {
    name: food?.name ?? '',
    serving: food?.serving ?? '',
    servingGrams: food?.servingGrams != null ? String(food.servingGrams) : '',
    kcal: num(food?.kcal ?? 0),
    proteinG: num(food?.proteinG ?? 0),
    satFatG: num(food?.satFatG ?? 0),
    sodiumMg: num(food?.sodiumMg ?? 0),
    addedSugarG: num(food?.addedSugarG ?? 0),
    fiberG: num(food?.fiberG ?? 0),
    vegetables: num(food?.vegetables ?? 0),
    fruits: num(food?.fruits ?? 0),
    dairy: num(food?.dairy ?? 0),
    wholeGrains: num(food?.wholeGrains ?? 0),
    healthyFats: num(food?.healthyFats ?? 0),
  }
}

function parse(text: string): number | null {
  const s = text.trim().replace(',', '.')
  if (s === '') return 0
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function MineForm({ initial, onSave, onCancel, onRemove }: Props) {
  const [values, setValues] = useState<Values>(() => start(initial))
  const [bad, setBad] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(key: keyof CustomFoodInput, text: string) {
    setValues((v) => ({ ...v, [key]: text }))
    setBad((b) => {
      if (!b.has(key)) return b
      const next = new Set(b)
      next.delete(key)
      return next
    })
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const wrong = new Set<string>()
    if (values.name.trim() === '') wrong.add('name')
    if (values.serving.trim() === '') wrong.add('serving')
    if (values.kcal.trim() === '') wrong.add('kcal')
    const nums = {} as Record<NumKey, number>
    for (const key of [...NUTRIENTS, ...GROUPS]) {
      const n = parse(values[key])
      if (n === null) wrong.add(key)
      else nums[key] = n
    }
    const grams = values.servingGrams.trim() === '' ? null : parse(values.servingGrams)
    if (values.servingGrams.trim() !== '' && grams === null) wrong.add('servingGrams')
    setBad(wrong)
    if (wrong.size > 0) {
      setError(LOOKUP.formError)
      return
    }
    setBusy(true)
    setError(null)
    try {
      await onSave({ name: values.name.trim(), serving: values.serving.trim(), servingGrams: grams, ...nums })
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setBusy(false)
    }
  }

  async function remove() {
    if (!onRemove) return
    if (!confirm) {
      setConfirm(true)
      return
    }
    setBusy(true)
    try {
      await onRemove()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setBusy(false)
    }
  }

  function field(key: keyof CustomFoodInput, opts: { wide?: boolean; placeholder?: string; decimal?: boolean } = {}) {
    const id = `stw-mf-${key}`
    return (
      <div className={opts.wide ? 'stw-mf-field is-wide' : 'stw-mf-field'}>
        <label htmlFor={id}>{LOOKUP.formLabels[key]}</label>
        <input
          id={id}
          className={bad.has(key) ? 'stw-mf-input is-bad' : 'stw-mf-input'}
          value={values[key]}
          inputMode={opts.decimal ? 'decimal' : undefined}
          placeholder={opts.placeholder}
          aria-invalid={bad.has(key)}
          onChange={(e) => set(key, e.target.value)}
        />
      </div>
    )
  }

  return (
    <form className="stw-mf" onSubmit={(e) => void submit(e)} noValidate>
      <section className="stw-mf-sec">
        <h4 className="stw-mf-h">{LOOKUP.formFood}</h4>
        <div className="stw-mf-grid is-food">
          {field('name', { wide: true, placeholder: LOOKUP.formNameHint })}
          {field('serving', { placeholder: LOOKUP.formServingHint })}
          {field('servingGrams', { decimal: true, placeholder: LOOKUP.formOptional })}
        </div>
      </section>

      <section className="stw-mf-sec">
        <h4 className="stw-mf-h">{LOOKUP.formPerServing}</h4>
        <div className="stw-mf-grid is-three">
          {NUTRIENTS.map((k) => (
            <div key={k} className="stw-mf-cell">
              {field(k, { decimal: true, placeholder: '0' })}
            </div>
          ))}
        </div>
      </section>

      <section className="stw-mf-sec">
        <h4 className="stw-mf-h">{LOOKUP.formGroups}</h4>
        <div className="stw-mf-grid is-five">
          {GROUPS.map((k) => (
            <div key={k} className="stw-mf-cell">
              {field(k, { decimal: true, placeholder: '0' })}
            </div>
          ))}
        </div>
      </section>

      {error !== null && (
        <p className="stw-pop-error" role="alert">
          {error}
        </p>
      )}

      <div className="stw-mf-foot">
        {onRemove && (
          <button type="button" className="stw-mf-remove" disabled={busy} onClick={() => void remove()}>
            {confirm ? LOOKUP.removeConfirm : LOOKUP.removeShort}
          </button>
        )}
        <button type="button" className="stw-mf-cancel" onClick={onCancel}>
          {LOOKUP.cancel}
        </button>
        <button type="submit" className="stw-mf-save" disabled={busy}>
          {busy ? LOOKUP.saving : LOOKUP.save}
        </button>
      </div>
    </form>
  )
}