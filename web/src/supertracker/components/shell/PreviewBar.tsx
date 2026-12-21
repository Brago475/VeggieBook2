import { useStrings } from '../../../i18n/useStrings'
import { usePreviewNotice } from '../../hooks/shell/usePreviewNotice'
import { ST_SHELL } from '../../strings/shell/shell'
import '../../styles/shell/preview.css'

// Thin notice at the top of SuperTracker2 while it is shared for review.
// Used by the app frame (AppShell) and the website frame (SiteShell).

export function PreviewBar() {
  const s = useStrings(ST_SHELL)
  const { hidden, hide } = usePreviewNotice()

  if (hidden) return null

  return (
    <div className="st2-preview" role="note">
      <svg className="st2-preview-icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 11v5M12 8h.01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="st2-preview-text">{s.preview}</p>
      <button type="button" className="st2-preview-close" aria-label={s.hidePreview} onClick={hide}>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}