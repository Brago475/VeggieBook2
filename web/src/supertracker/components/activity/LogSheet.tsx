import { useEffect, useId, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  addActivity,
  deleteActivity,
  editActivity,
  getVariants,
  MAX_MINUTES,
  MAX_NOTE,
  parseMinutes,
  type Activity,
  type ActivityEntry,
  type ActivityIconName,
  type ActivityKind,
  type ActivitySet,
  type DistanceUnit,
  type Intensity,
} from '../../api/activity/activityApi'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_TRACKER } from '../../strings/common/tracker'
import { pace, variantLabel, volumeLb } from '../../utils/activityText'
import { count } from '../../utils/format'
import { BottomSheet } from '../common/BottomSheet'
import { ActivityIcon } from './ActivityIcon'

// Logs time for one activity type, or changes a logged one. Which one? picks
// the exact kind of the type (its level follows the original METs rule, so
// How hard is shown, not picked). Then it asks what fits: distance and pace
// for distance activities, exercises with sets, reps and weight for
// strength. A logged activity keeps its kind.

export type LogTarget = {
  activityId: number
  name: string
  group: string
  variant: string
  icon: ActivityIconName
  kind: ActivityKind
  intensity: Intensity
  unit: DistanceUnit
}

export function targetOf(act: Activity): LogTarget {
  return {
    activityId: act.id,
    name: act.name,
    group: act.group,
    variant: act.variant,
    icon: act.icon,
    kind: act.kind,
    intensity: act.intensity,
    unit: act.distanceUnit ?? 'mi',
  }
}

export function targetOfEntry(e: ActivityEntry): LogTarget {
  return {
    activityId: e.activityId,
    name: e.name,
    group: e.group,
    variant: e.variant,
    icon: e.icon,
    kind: e.kind,
    intensity: e.intensity,
    unit: e.distanceUnit ?? (e.icon === 'swimming' ? 'laps' : 'mi'),
  }
}

type Row = {
  key: number
  exercise: string
  sets: string
  reps: string
  weight: string
}

type Props = {
  date: string
  dateText: string
  target: LogTarget
  entry?: ActivityEntry
  onSaved: () => void
  onClose: () => void
}

const LEVELS: Intensity[] = ['light', 'moderate', 'vigorous']
const MINUTE_STEP = 5
const MAX_DISTANCE = 1000

function toRows(sets: ActivitySet[]): Row[] {
  return sets.map((s, i) => ({
    key: i,
    exercise: s.exercise,
    sets: String(s.sets),
    reps: String(s.reps),
    weight: s.weightLb > 0 ? String(s.weightLb) : '',
  }))
}

function num(text: string): number {
  const value = text.trim()
  return value === '' ? NaN : Number(value)
}

export function LogSheet({ date, dateText, target, entry, onSaved, onClose }: Props) {
  const a = useStrings(ST_ACTIVITY)
  const t = useStrings(ST_TRACKER)
  const listId = useId()
  const strength = target.kind === 'strength'
  const hasDistance = target.kind === 'distance'

  const [chosen, setChosen] = useState<LogTarget>(target)
  const [variants, setVariants] = useState<Activity[] | null>(null)
  const [minutes, setMinutes] = useState(() => String(entry?.minutes ?? (strength ? 45 : 30)))
  const [distance, setDistance] = useState(() => (entry?.distance != null ? String(entry.distance) : ''))
  const [rows, setRows] = useState<Row[]>(() =>
    entry
      ? toRows(entry.sets)
      : strength
        ? [{ key: 0, exercise: a.exerciseNames[0], sets: '3', reps: '10', weight: '' }]
        : [],
  )
  const [nextKey, setNextKey] = useState(100)
  const [note, setNote] = useState(entry?.note ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // The other kinds of this type, for Which one? A logged activity keeps its kind.
  useEffect(() => {
    if (entry) return
    let cancelled = false
    getVariants(target.activityId)
      .then((list) => {
        if (!cancelled) setVariants(list)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [entry, target.activityId])

  const mins = parseMinutes(minutes)
  const dist = distance.trim() === '' ? 0 : num(distance)
  const distOk = Number.isFinite(dist) && dist >= 0 && dist <= MAX_DISTANCE
  const paceText = chosen.unit === 'mi' && mins !== null && distOk && dist > 0 ? pace(mins, dist) : null
  const distStep = chosen.unit === 'laps' ? 1 : 0.5

  const parsed = rows.map((r) => ({
    exercise: r.exercise.trim(),
    sets: num(r.sets),
    reps: num(r.reps),
    weightLb: r.weight.trim() === '' ? 0 : num(r.weight),
  }))
  const goodSets: ActivitySet[] = parsed.filter(
    (s) =>
      s.exercise !== '' &&
      Number.isInteger(s.sets) &&
      s.sets >= 1 &&
      s.sets <= 50 &&
      Number.isInteger(s.reps) &&
      s.reps >= 1 &&
      s.reps <= 500 &&
      Number.isFinite(s.weightLb) &&
      s.weightLb >= 0 &&
      s.weightLb <= 2000,
  )
  const totalSets = goodSets.reduce((n, s) => n + s.sets, 0)

  function stepMinutes(step: number) {
    const base = mins ?? 0
    setMinutes(String(Math.min(MAX_MINUTES, Math.max(MINUTE_STEP, base + step))))
  }

  function stepDistance(step: number) {
    const base = distOk ? dist : 0
    setDistance(String(Math.max(0, Math.round((base + step) * 10) / 10)))
  }

  function setRow(key: number, field: Exclude<keyof Row, 'key'>, value: string) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)))
  }

  function addRow() {
    setRows((prev) => [...prev, { key: nextKey, exercise: '', sets: '3', reps: '10', weight: '' }])
    setNextKey((k) => k + 1)
  }

  async function save() {
    if (mins === null) {
      setError(a.errMinutes)
      return
    }
    if (hasDistance && !distOk) {
      setError(a.errDistance)
      return
    }
    if (strength && goodSets.length !== parsed.length) {
      setError(a.errExercise)
      return
    }

    setSaving(true)
    setError(null)
    const extra = {
      distance: hasDistance ? dist : undefined,
      note: note.trim(),
      sets: strength ? goodSets : undefined,
    }
    try {
      if (entry) await editActivity(entry.id, mins, extra)
      else await addActivity(date, chosen.activityId, mins, extra)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setSaving(false)
    }
  }

  async function remove() {
    if (!entry) return
    setSaving(true)
    setError(null)
    try {
      await deleteActivity(entry.id)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
      setSaving(false)
    }
  }

  const levelNote =
    chosen.intensity === 'light' ? a.lightNote : chosen.intensity === 'vigorous' ? a.vigorousNote : a.moderateNote
  const canPick = !entry && variants !== null && variants.length > 1

  return (
    <BottomSheet title={chosen.group} sub={dateText} closeLabel={t.close} onClose={onClose}>
      <div className="st2a-log-head">
        <span className="st2a-icon is-lg">
          <ActivityIcon name={chosen.icon} size={24} />
        </span>
        <span className="st2-hint">{levelNote}</span>
      </div>

      {canPick ? (
        <label className="st2a-field">
          <span className="st2a-label">{a.whichOne}</span>
          <select
            className="st2a-select"
            value={chosen.activityId}
            onChange={(e) => {
              const pick = variants.find((v) => v.id === Number(e.target.value))
              if (pick) setChosen(targetOf(pick))
            }}
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {variantLabel(v.variant, a)} ({a[v.intensity]})
              </option>
            ))}
          </select>
        </label>
      ) : (
        chosen.variant !== '' && (
          <div className="st2a-field">
            <span className="st2a-label">{a.whichOne}</span>
            <p className="st2a-variant">{variantLabel(chosen.variant, a)}</p>
          </div>
        )
      )}

      {strength && (
        <section className="st2a-field">
          <h3 className="st2a-label">{a.exercises}</h3>
          <datalist id={listId}>
            {a.exerciseNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          {rows.map((r) => (
            <div key={r.key} className="st2a-ex">
              <div className="st2a-ex-top">
                <input
                  className="st2a-ex-name"
                  list={listId}
                  maxLength={60}
                  aria-label={a.exercise}
                  placeholder={a.exercise}
                  value={r.exercise}
                  onChange={(e) => setRow(r.key, 'exercise', e.target.value)}
                />
                <button
                  type="button"
                  className="st2a-ex-remove"
                  aria-label={a.removeExercise}
                  onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <div className="st2a-ex-nums">
                <label>
                  {a.sets}
                  <input inputMode="numeric" value={r.sets} onChange={(e) => setRow(r.key, 'sets', e.target.value)} />
                </label>
                <label>
                  {a.reps}
                  <input inputMode="numeric" value={r.reps} onChange={(e) => setRow(r.key, 'reps', e.target.value)} />
                </label>
                <label>
                  {a.weightLb}
                  <input inputMode="decimal" value={r.weight} onChange={(e) => setRow(r.key, 'weight', e.target.value)} />
                </label>
              </div>
            </div>
          ))}
          <button type="button" className="st2a-ex-add" onClick={addRow}>
            + {a.addExercise}
          </button>
          <p className="st2a-ex-total">
            <span>
              {count(totalSets)} {a.setsWord}
            </span>
            <span>
              {a.totalLifted}{' '}
              <strong>
                {count(volumeLb(goodSets))} {a.lb}
              </strong>
            </span>
          </p>
        </section>
      )}

      <section className="st2a-field">
        <h3 className="st2a-label">{a.howLong}</h3>
        <div className="st2a-stepper">
          <button type="button" className="st2a-step" aria-label={a.less} onClick={() => stepMinutes(-MINUTE_STEP)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M5 12h14" />
            </svg>
          </button>
          <label className="st2a-step-box">
            <input
              className="st2a-step-input"
              inputMode="numeric"
              aria-label={a.minutesLabel}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
            <span>{a.min}</span>
          </label>
          <button type="button" className="st2a-step" aria-label={a.more} onClick={() => stepMinutes(MINUTE_STEP)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </section>

      {hasDistance && (
        <section className="st2a-field">
          <h3 className="st2a-label">{a.howFar}</h3>
          <div className="st2a-stepper">
            <button type="button" className="st2a-step" aria-label={a.less} onClick={() => stepDistance(-distStep)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <label className="st2a-step-box">
              <input
                className="st2a-step-input"
                inputMode="decimal"
                aria-label={a.distanceLabel}
                placeholder="0"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
              />
              <span>{chosen.unit === 'laps' ? a.laps : a.mi}</span>
            </label>
            <button type="button" className="st2a-step" aria-label={a.more} onClick={() => stepDistance(distStep)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
          {paceText !== null && (
            <p className="st2a-pace">
              <span>{a.pace}</span>
              <strong>
                {paceText} {a.perMile}
              </strong>
            </p>
          )}
        </section>
      )}

      <section className="st2a-field">
        <h3 className="st2a-label">{a.howHard}</h3>
        <div className="st2a-levels">
          {LEVELS.map((l) => (
            <span key={l} className={`st2a-level${l === chosen.intensity ? ' is-on' : ''}`}>
              {a[l]}
            </span>
          ))}
        </div>
        {canPick && <p className="st2-hint">{a.levelHint}</p>}
      </section>

      <label className="st2a-field">
        <span className="st2a-label">{a.progressNote}</span>
        <textarea
          className="st2a-note-input"
          rows={2}
          maxLength={MAX_NOTE}
          placeholder={a.notePlaceholder[target.kind]}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      {error !== null && (
        <p className="st2-error" role="alert">
          {error || a.loadFailed}
        </p>
      )}

      <button type="button" className="st2a-save" onClick={() => void save()} disabled={saving}>
        {saving ? a.saving : a.save}
      </button>

      {entry && (
        <button type="button" className="st2a-remove-link" onClick={() => void remove()} disabled={saving}>
          {a.removeEntry}
        </button>
      )}
    </BottomSheet>
  )
}