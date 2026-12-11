import { useStrings } from '../../../i18n/useStrings'
import { ST_WEIGH_REMINDER } from '../../strings/progress/weighInReminder'
import '../../styles/progress/weighInReminder.css'

// Shown during a week with no weigh-in, on the Home Page, the Activity
// screen and the website Today. Weigh in opens the Progress tab.

type Props = {
  onWeighIn: () => void
}

export function WeighInReminder({ onWeighIn }: Props) {
  const w = useStrings(ST_WEIGH_REMINDER)

  return (
    <section className="st2-wib" role="status" aria-label={w.title}>
      <span className="st2-wib-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="4" />
          <path d="M8 9a4 4 0 0 1 8 0M12 9l1.5-2" />
        </svg>
      </span>
      <span className="st2-wib-text">
        <strong className="st2-wib-title">{w.title}</strong>
        <span className="st2-wib-sub">{w.due}</span>
      </span>
      <button type="button" className="st2-wib-btn" onClick={onWeighIn}>
        {w.button}
      </button>
    </section>
  )
}