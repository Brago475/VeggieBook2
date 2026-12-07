import { createContext, useContext, useEffect, useRef } from 'react'

// Lets a screen inside the app frame take over its top bar: a back button,
// its own title and an optional action. The website has no frame, so
// useShellBar returns false there and the screen shows its own header.

export type ShellBar = {
  title: string
  onBack: () => void
  action?: { label: string; onClick: () => void } | null
}

type BarContext = {
  inFrame: boolean
  set: (bar: ShellBar | null) => void
}

export const ShellBarContext = createContext<BarContext>({ inFrame: false, set: () => {} })

export function useShellBar(bar: ShellBar): boolean {
  const { inFrame, set } = useContext(ShellBarContext)
  const latest = useRef(bar)

  useEffect(() => {
    latest.current = bar
  })

  const title = bar.title
  const actionLabel = bar.action?.label ?? null

  useEffect(() => {
    if (!inFrame) return
    set({
      title,
      onBack: () => latest.current.onBack(),
      action:
        actionLabel === null ? null : { label: actionLabel, onClick: () => latest.current.action?.onClick() },
    })
    return () => set(null)
  }, [inFrame, set, title, actionLabel])

  return inFrame
}