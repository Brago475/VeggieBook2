import type { ReactNode } from 'react'

// Line icons for the SuperTracker2 frame (24 grid, 1.8 stroke), shared by
// the app and the website. They take the text color.

export type ShellIconName =
  | 'today'
  | 'lookup'
  | 'recipes'
  | 'progress'
  | 'reports'
  | 'plan'
  | 'back'
  | 'collapse'
  | 'expand'
  | 'menu'
  | 'signout'
  | 'updown'
  | 'plus'

const PATHS: Record<ShellIconName, ReactNode> = {
  today: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </>
  ),
  lookup: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  recipes: <path d="M6 3v8M4 3v4a2 2 0 0 0 4 0V3M6 11v10M17 21V3c-2 1-3 4-3 8h3" />,
  progress: (
    <>
      <path d="M3 21h18" />
      <path d="M6 17v-5" />
      <path d="M11 17V7" />
      <path d="M16 17v-8" />
      <path d="M21 17V4" />
    </>
  ),
  reports: (
    <>
      <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </>
  ),
  plan: (
    <>
      <path d="M9 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3" />
      <rect x="9" y="2.5" width="6" height="3.5" rx="1" />
      <path d="m9 13.5 2 2 4-4" />
    </>
  ),
  back: (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  collapse: (
    <>
      <path d="M4 4v16" />
      <path d="M20 12H9" />
      <path d="m13 8-4 4 4 4" />
    </>
  ),
  expand: (
    <>
      <path d="M20 4v16" />
      <path d="M4 12h11" />
      <path d="m11 8 4 4-4 4" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  signout: (
    <>
      <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" />
      <path d="M10 16l-4-4 4-4" />
      <path d="M6 12h10" />
    </>
  ),
  updown: (
    <>
      <path d="m8 9 4-4 4 4" />
      <path d="m8 15 4 4 4-4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
}

type Props = {
  name: ShellIconName
  size?: number
  stroke?: number
}

export function ShellIcon({ name, size = 20, stroke = 1.8 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}