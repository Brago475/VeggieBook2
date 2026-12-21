import { useEffect } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import '../../styles/lookup/addStatus.css'

// After an add: a small alert at the bottom of the screen with a green tag
// ("Added"), the food and amount, and the meal and day under it. It hides
// after SHOW_MS or with X. Errors stay in the panel.

const SHOW_MS = 4500

type Props = {
  notice: string | null
  error: string | null
  onDismiss: () => void
}

function parts(notice: string): { tag: string | null; text: string; where: string | null } {
  const colon = notice.indexOf(': ')
  const tag = colon > 0 && colon < 20 ? notice.slice(0, colon) : null
  const body = tag ? notice.slice(colon + 2) : notice
  const where = /^(.*)\s\(([^()]*)\)$/.exec(body)
  return { tag, text: where ? where[1] : body, where: where ? where[2] : null }
}

export function AddStatus({ notice, error, onDismiss }: Props) {
  const L = useStrings(ST_LOOKUP)

  useEffect(() => {
    if (notice === null) return
    const timer = window.setTimeout(onDismiss, SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  const p = notice !== null ? parts(notice) : null

  return (
    <>
      {p && (
        <div className="st2-toast" role="status">
          {p.tag && (
            <span className="st2-toast-tag">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {p.tag}
            </span>
          )}
          <span className="st2-toast-text">
            <strong>{p.text}</strong>
            {p.where && <span>{p.where}</span>}
          </span>
          <button type="button" className="st2-toast-x" aria-label={L.close} onClick={onDismiss}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}
      {error !== null && (
        <p className="st2-lu-msg is-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}