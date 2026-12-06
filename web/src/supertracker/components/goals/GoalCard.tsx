import { useStrings } from '../../../i18n/useStrings'
import type { Goal } from '../../api/goals/goalsApi'
import { ST_GOALS } from '../../strings/goals/goals'
import { goalSummary } from '../../utils/goalText'
import { DayDots } from '../common/DayDots'
import { GoalWeekBar } from './GoalWeekBar'

// One active goal on the Progress tab. Opens the goal's check-in.

type Props = {
  goal: Goal
  title: string
  today: string
  onOpen: () => void
}

export function GoalCard({ goal, title, today, onOpen }: Props) {
  const s = useStrings(ST_GOALS)

  return (
    <li>
      <button type="button" className="st2-goal" onClick={onOpen}>
        <span className="st2-goal-head">
          <span className="st2-goal-title">{title}</span>
          <span className={`st2-goal-tag${goal.auto ? ' is-auto' : ''}`}>{goal.auto ? s.auto : s.tapDays}</span>
        </span>
        {goal.week ? (
          <GoalWeekBar week={goal.week} />
        ) : (
          <DayDots days={goal.days} today={today} letters={s.dayLetters} names={s.dayNames} metWord={s.met} />
        )}
        <span className="st2-hint">{goalSummary(s, goal, s.daysThisWeek)}</span>
      </button>
    </li>
  )
}