import { useState, type FormEvent } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { GOAL_CATEGORIES, MAX_CUSTOM_LENGTH, type Goals, type NewGoal } from '../../api/goals/goalsApi'
import { ST_GOALS } from '../../strings/goals/goals'
import { goalTitle } from '../../utils/goalText'

// Add a goal: the presets grouped by type, with the account's own targets,
// or a goal in the account's own words.

type Props = {
  goals: Goals
  onAdd: (input: NewGoal) => Promise<void>
  onDone: () => void
}

const OWN = 'own'

export function AddGoal({ goals, onAdd, onDone }: Props) {
  const s = useStrings(ST_GOALS)
  const [choice, setChoice] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const onList = new Set(goals.active.map((g) => g.presetKey).filter((k): k is string => k !== null))
  const full = goals.active.length >= goals.maxActive

  async function submit(e: FormEvent) {
    e.preventDefault()
    let input: NewGoal
    if (choice === OWN) {
      const value = text.trim()
      if (value.length === 0) {
        setMessage(s.errChoose)
        return
      }
      if (value.length > MAX_CUSTOM_LENGTH) {
        setMessage(s.errLong)
        return
      }
      input = { customText: value }
    } else if (choice !== null) {
      input = { presetKey: choice }
    } else {
      setMessage(s.errChoose)
      return
    }

    setSaving(true)
    setMessage(null)
    try {
      await onAdd(input)
      onDone()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="st2-goal-screen" onSubmit={submit}>
      <button type="button" className="st2-meal-copy st2-goal-back" onClick={onDone}>
        ← {s.back}
      </button>
      <h2 className="st2-plan-h2">{s.addTitle}</h2>
      <p className="st2-hint">{s.addHint}</p>

      {full && <p className="st2-error">{s.full}</p>}

      {GOAL_CATEGORIES.map((category) => {
        const presets = goals.presets.filter((p) => p.category === category)
        if (presets.length === 0) return null
        return (
          <fieldset key={category} className="st2-goal-group">
            <legend className="st2-goal-cat">{s.categories[category]}</legend>
            {presets.map((p) => {
              const taken = onList.has(p.key)
              const on = choice === p.key
              return (
                <button
                  key={p.key}
                  type="button"
                  className={`st2-goal-opt${on ? ' is-on' : ''}`}
                  aria-pressed={on}
                  disabled={taken || full}
                  onClick={() => {
                    setChoice(p.key)
                    setMessage(null)
                  }}
                >
                  <span>{goalTitle(s, p.key, null, p.target)}</span>
                  <span className={`st2-goal-tag${p.auto ? ' is-auto' : ''}`}>
                    {taken ? s.onList : p.auto ? s.auto : s.tapDays}
                  </span>
                </button>
              )
            })}
          </fieldset>
        )
      })}

      <fieldset className="st2-goal-group">
        <legend className="st2-goal-cat">{s.ownTitle}</legend>
        <label className="visually-hidden" htmlFor="st2-goal-own">
          {s.ownLabel}
        </label>
        <input
          id="st2-goal-own"
          className={`st2-input st2-goal-own${choice === OWN ? ' is-on' : ''}`}
          maxLength={MAX_CUSTOM_LENGTH}
          placeholder={s.ownPlaceholder}
          value={text}
          disabled={full}
          onFocus={() => setChoice(OWN)}
          onChange={(ev) => {
            setChoice(OWN)
            setText(ev.target.value)
            setMessage(null)
          }}
        />
        <p className="st2-hint">{s.ownHint}</p>
      </fieldset>

      {message !== null && (
        <p className="st2-error" role="alert">
          {message}
        </p>
      )}

      <button type="submit" className="st2-start" disabled={saving || full}>
        {saving ? s.adding : s.addButton}
      </button>
    </form>
  )
}