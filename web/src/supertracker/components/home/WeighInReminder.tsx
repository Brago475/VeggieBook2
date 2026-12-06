import { useStrings } from '../../../i18n/useStrings'
import { ST_PROGRESS } from '../../strings/progress/progress'

// Shown on Today during a week with no weigh-in. Opens the Progress tab.

type Props = {
  onWeighIn: () => void
}

export function WeighInReminder({ onWeighIn }: Props) {
  const p = useStrings(ST_PROGRESS)

  return (
    <div className="st2-wi-reminder" role="status">
      <p>{p.reminder}</p>
      <button type="button" className="st2-chip is-on" onClick={onWeighIn}>
        {p.reminderButton}
      </button>
    </div>
  )
}