import { useEffect, useId, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import {
  addActivity,
  deleteActivity,
  editActivity,
  ENTRY_STATUSES,
  getVariants,
  MAX_MINUTES,
  MAX_NOTE,
  PARTS_OF_DAY,
  parseMinutes,
  type Activity,
  type ActivityEntry,
  type ActivityExtra,
  type ActivityIconName,
  type ActivityKind,
  type ActivitySet,
  type DistanceUnit,
  type EntryStatus,
  type Intensity,
  type PartOfDay,
} from '../../api/activity/activityApi'
import { useNow } from '../../hooks/activity/useNow'
import { ST_ACTIVITY } from '../../strings/activity/activity'
import { ST_TRACKER } from '../../strings/common/tracker'
import {
  clock,
  clockTime,
  elapsedSeconds,
  pace,
  partOfDayAt,
  timedMinutes,
  variantLabel,
  volumeLb,
} from '../../utils/activityText'
import { count } from '../../utils/format'
import { ActivityIcon } from './ActivityIcon'
import { VariantPicker, type VariantOption } from './VariantPicker'
import '../../styles/activity/tones.css'
import '../../styles/activity/sheet-timer.css'

// Logs one activity type, or changes a logged one. Every status shows the
// same rows, so the sheet keeps one height: Which one?, When? (Timer and
// Started while in progress), How long? (the goal while in progress), How
// far? with pace for distance activities, exercises for strength, and a
// progress note. Status and Save stay at the bottom. A running activity
// keeps its timer counting here. A logged activity keeps its kind.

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

const MINUTE_STEP = 5
const MAX_DISTANCE = 1000
const DURATIONS = [15, 30, 45, 60] as const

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
  const titleId = useId()

  const [chosen, setChosen] = useState<LogTarget>(target)
  const [variants, setVariants] = useState<Activity[] | null>(null)
  const [status, setStatus] = useState<EntryStatus>(entry?.status ?? 'done')
  const [part, setPart] = useState<PartOfDay>(entry?.partOfDay ?? partOfDayAt())
  const [minutes, setMinutes] = useState(() => String(entry?.minutes ?? (target.kind === 'strength' ? 45 : 30)))
  const [distance, setDistance] = useState(() => (entry?.distance != null ? String(entry.distance) : ''))
  const [rows, setRows] = useState<Row[]>(() =>
    entry
      ? toRows(entry.sets)
      : target.kind === 'strength'
        ? [{ key: 0, exercise: a.exerciseNames[0], sets: '3', reps: '10', weight: '' }]
        : [],
  )
  const [nextKey, setNextKey] = useState(100)
  const [note, setNote] = useState(entry?.note ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const strength = chosen.kind === 'strength'
  const hasDistance = chosen.kind === 'distance'
  const startedAt = entry?.status === 'active' ? entry.startedAt : null
  const running = startedAt !== null
  const now = useNow(status === 'active' && running)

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
  const paceText =
    status !== 'active' && chosen.unit === 'mi' && mins !== null && distOk && dist > 0 ? pace(mins, dist) : null
  const distStep = chosen.unit === 'laps' ? 1 : 0.5
  const timerText = startedAt ? clock(elapsedSeconds(startedAt, now)) : '0:00'
  const startedText = startedAt ? clockTime(startedAt, t.locale) : a.now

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

  const options: VariantOption[] = (entry || variants === null ? [null] : variants).map((v) =>
    v === null
      ? { id: chosen.activityId, label: variantLabel(chosen.variant, a), level: a[chosen.intensity], intensity: chosen.intensity }
      : { id: v.id, label: variantLabel(v.variant, a), level: a[v.intensity], intensity: v.intensity },
  )

  function pickStatus(next: EntryStatus) {
    setStatus(next)
    // Finishing a running activity from the sheet starts from the timed minutes.
    if (next === 'done' && startedAt) setMinutes(String(timedMinutes(startedAt, Date.now())))
  }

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
    const extra: ActivityExtra = {
      distance: hasDistance ? dist : undefined,
      note: note.trim(),
      sets: strength ? goodSets : undefined,
      status,
      partOfDay: status === 'active' ? partOfDayAt() : part,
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

  const saveLabel =
    status === 'active'
      ? running
        ? a.save
        : a.startNow
      : status === 'planned'
        ? a.saveForLater
        : entry
          ? entry.status === 'done'
            ? a.save
            : a.saveAsDone
          : a.logIt

  return (
    <div className="st2l" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" className="st2l-backdrop" aria-label={a.close} onClick={onClose} />
      <div className="st2l-panel">
        <header className="st2l-head">
          <span className="st2l-grip" aria-hidden="true" />
          <div className="st2l-title-row">
            <span className={`st2a-icon is-lg tone-${chosen.icon}`}>
              <ActivityIcon name={chosen.icon} size={24} />
            </span>
            <div className="st2l-title-text">
              <h2 id={titleId}>{chosen.group}</h2>
              <span>{dateText}</span>
            </div>
            <button type="button" className="st2l-close" aria-label={a.close} onClick={onClose}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </header>

        <div className="st2l-body">
          <section className="st2l-field">
            <h3 className="st2l-label">{a.whichOne}</h3>
            <VariantPicker
              label={a.whichOne}
              options={options}
              value={chosen.activityId}
              onChange={(id) => {
                const pick = variants?.find((v) => v.id === id)
                if (pick) setChosen(targetOf(pick))
              }}
            />
          </section>

          {strength && (
            <section className="st2l-field">
              <h3 className="st2l-label">{a.exercises}</h3>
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

          {status === 'active' ? (
            <div className="st2l-pair">
              <section className="st2l-field">
                <h3 className="st2l-label">{a.timer}</h3>
                <div className="st2l-timer">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="13" r="8" />
                    <path d="M12 9v4l3 2M9 2h6" />
                  </svg>
                  <strong>{timerText}</strong>
                </div>
              </section>
              <section className="st2l-field">
                <h3 className="st2l-label">{a.started}</h3>
                <div className="st2l-timer is-clock">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <span>{startedText}</span>
                </div>
              </section>
            </div>
          ) : (
            <section className="st2l-field">
              <h3 className="st2l-label">{a.when}</h3>
              <div className="st2l-parts" role="group" aria-label={a.when}>
                {PARTS_OF_DAY.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`st2l-chip${part === p ? ' is-on' : ''}`}
                    aria-pressed={part === p}
                    onClick={() => setPart(p)}
                  >
                    {a.partsOfDay[p]}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="st2l-field">
            <h3 className="st2l-label">{status === 'active' ? a.goal : a.howLong}</h3>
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
            <div className="st2l-durations" role="group" aria-label={a.howLong}>
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`st2l-chip${mins === d ? ' is-on' : ''}`}
                  aria-pressed={mins === d}
                  onClick={() => setMinutes(String(d))}
                >
                  {d} {a.min}
                </button>
              ))}
            </div>
          </section>

          {hasDistance && (
            <section className="st2l-field">
              <h3 className="st2l-label">{a.howFar}</h3>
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
              <p className="st2l-pace">
                <span>{a.pace}</span>
                <strong>{paceText !== null ? `${paceText} ${a.perMile}` : '-'}</strong>
              </p>
            </section>
          )}

          <label className="st2l-field">
            <span className="st2l-label">{a.progressNote}</span>
            <textarea
              className="st2l-note"
              rows={2}
              maxLength={MAX_NOTE}
              placeholder={a.howDidItGo}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>

          {error !== null && (
            <p className="st2-error" role="alert">
              {error || a.loadFailed}
            </p>
          )}
        </div>

        <footer className="st2l-foot">
          <div className="st2l-status" role="radiogroup" aria-label={a.statusLabel}>
            {ENTRY_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={status === s}
                className={`st2l-seg${status === s ? ' is-on' : ''}`}
                onClick={() => pickStatus(s)}
              >
                <span className={`st2-dot is-${s}`} aria-hidden="true" />
                {a.statuses[s]}
              </button>
            ))}
          </div>
          <button type="button" className="st2l-save" onClick={() => void save()} disabled={saving}>
            {saving ? a.saving : saveLabel}
          </button>
          {entry && (
            <button type="button" className="st2l-delete" onClick={() => void remove()} disabled={saving}>
              {a.deleteEntry}
            </button>
          )}
        </footer>
      </div>
    </div>
  )
}