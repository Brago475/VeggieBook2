import type { GoalWeek } from '../../api/goals/goalsApi'

// Progress bar for a weekly goal.

type Props = {
  week: GoalWeek
}

export function GoalWeekBar({ week }: Props) {
  const pct = week.goal > 0 ? Math.min(100, Math.round((week.have / week.goal) * 100)) : 0
  return (
    <span className={`st2-goal-bar${week.met ? ' is-met' : ''}`} aria-hidden="true">
      <span style={{ width: `${pct}%` }} />
    </span>
  )
}