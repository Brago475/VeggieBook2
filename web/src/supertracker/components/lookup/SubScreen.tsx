import type { ReactNode } from 'react'
import { useShellBar } from '../../hooks/shell/useShellBar'

// A screen opened from Look up. In the app frame the top bar shows its
// title and back button; elsewhere it shows its own back button.

type Props = {
  title: string
  onBack: () => void
  children: ReactNode
}

export function SubScreen({ title, onBack, children }: Props) {
  const inFrame = useShellBar({ title, onBack })

  return (
    <div className="st2-addfood st2lu">
      {!inFrame && (
        <button type="button" className="st2-guide st2-back" onClick={onBack}>
          ‹ {title}
        </button>
      )}
      {children}
    </div>
  )
}