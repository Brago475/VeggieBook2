import { useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Goals } from '../../api/goals/goalsApi'
import type { Units } from '../../api/common/superTrackerApi'
import type { WeighIns } from '../../api/progress/weighInApi'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { ST_REPORTS } from '../../strings/reports/reports'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_WEIGHT } from '../../strings/progress/weightManager'
import { GoalsSection } from '../goals/GoalsSection'
import { WeighInCalendar } from './WeighInCalendar'
import { WeighInCard } from './WeighInCard'
import { WeighInHistory } from './WeighInHistory'
import { WeightManagerScreen } from './WeightManagerScreen'

// Progress tab: View reports, My goals, then the weekly weigh-in with a way
// into My weight manager, which opens inside this tab.

type Props = {
  today: string
  onOpenReports: () => void
  goals: Goals | null
  goalsError: string | null
  onRetryGoals: () => void
  onAddGoal: () => void
  onOpenGoal: (id: number) => void
  weighIns: WeighIns | null
  error: string | null
  units: Units
  onRetry: () => void
  onSave: (weightKg: number) => Promise<void>
  onEdit: (id: number, weightKg: number) => Promise<void>
  onRemove: (id: number) => Promise<void>
}

export function ProgressTab({
  today,
  onOpenReports,
  goals,
  goalsError,
  onRetryGoals,
  onAddGoal,
  onOpenGoal,
  weighIns,
  error,
  units,
  onRetry,
  onSave,
  onEdit,
  onRemove,
}: Props) {
  const p = useStrings(ST_PROGRESS)
  const r = useStrings(ST_REPORTS)
  const t = useStrings(ST_TRACKER)
  const m = useStrings(ST_WEIGHT)
  const [manager, setManager] = useState(false)

  if (manager) {
    return <WeightManagerScreen units={units} onBack={() => setManager(false)} />
  }

  return (
    <div className="st2-progress">
      <button type="button" className="st2-secondary st2-rep-open" onClick={onOpenReports}>
        {r.open}
      </button>

      <GoalsSection
        goals={goals}
        error={goalsError}
        today={today}
        onRetry={onRetryGoals}
        onAdd={onAddGoal}
        onOpen={onOpenGoal}
      />

      <section className="st2-plan-section">
        <h2 className="st2-plan-h2">{p.weighTitle}</h2>

        {error !== null ? (
          <div className="st2-panel">
            <p className="st2-error">{error || p.loadFailed}</p>
            <button type="button" className="st2-guide" onClick={onRetry}>
              {p.retry}
            </button>
          </div>
        ) : weighIns === null ? (
          <p className="st2-hint">{p.loading}</p>
        ) : (
          <>
            <WeighInCard data={weighIns} units={units} locale={t.locale} onSave={onSave} onEdit={onEdit} />
            <WeighInCalendar data={weighIns} units={units} locale={t.locale} />
            <WeighInHistory
              entries={weighIns.entries}
              units={units}
              locale={t.locale}
              onEdit={onEdit}
              onRemove={onRemove}
            />
          </>
        )}

        <button type="button" className="st2-secondary st2-rep-open" onClick={() => setManager(true)}>
          {m.open}
        </button>
        <p className="st2-hint">{p.habitNote}</p>
      </section>
    </div>
  )
}