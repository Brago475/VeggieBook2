import type { GoalDay } from '../../api/goals/goalsApi'

// Seven day dots, Monday to Sunday. Met days are filled, today has an
// outline, and days after today are dashed. With onToggle, past days and
// today can be tapped.

type Props = {
  days: GoalDay[]
  today: string
  letters: string[]
  names: string[]
  metWord: string
  busy?: boolean
  onToggle?: (date: string, done: boolean) => void
}

export function DayDots({ days, today, letters, names, metWord, busy, onToggle }: Props) {
  return (
    <span className={`st2-dots${onToggle ? ' is-tappable' : ''}`}>
      {days.map((d, i) => {
        const future = d.date > today
        const cls = [
          'st2-dot',
          d.met === true ? 'is-met' : '',
          d.date === today ? 'is-today' : '',
          future ? 'is-future' : '',
        ]
          .filter(Boolean)
          .join(' ')
        const label = `${names[i]}${d.met === true ? `, ${metWord}` : ''}`

        if (onToggle && !future) {
          return (
            <button
              key={d.date}
              type="button"
              className={cls}
              aria-label={names[i]}
              aria-pressed={d.met === true}
              disabled={busy}
              onClick={() => onToggle(d.date, d.met !== true)}
            >
              {letters[i]}
            </button>
          )
        }
        return (
          <span key={d.date} className={cls} role="img" aria-label={label}>
            {letters[i]}
          </span>
        )
      })}
    </span>
  )
}