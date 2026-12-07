import type { ReactNode } from 'react'
import type { ActivityIconName } from '../../api/activity/activityApi'

// Line icons for activities (24 grid, 2 stroke). The icon key comes from
// the API (api/SuperTracker/ActivityKinds.cs). They take the text color.

const PATHS: Record<ActivityIconName, ReactNode> = {
  walking: (
    <>
      <circle cx="13" cy="4" r="2" />
      <path d="M9 21l3-7 3 3v4M7 12l3-4 4 1 3 4" />
    </>
  ),
  running: (
    <>
      <circle cx="15" cy="4" r="2" />
      <path d="M7 21l3-5 3 2 1 3M5 11l4-3h5l2 4 3 1M10 16l2-6" />
    </>
  ),
  cycling: (
    <>
      <circle cx="6" cy="17" r="3.5" />
      <circle cx="18" cy="17" r="3.5" />
      <path d="M6 17l4-7h5l3 7M10 10l2 7H6M13 6h3" />
    </>
  ),
  lifting: <path d="M3 10v4M21 10v4M6.5 7v10M17.5 7v10M6.5 12h11" />,
  swimming: (
    <>
      <path d="M3 18c2 0 2-1.5 4.5-1.5S10 18 12 18s2.5-1.5 4.5-1.5S19 18 21 18M3 14c2 0 2-1.5 4.5-1.5S10 14 12 14M8 11l4-4 4 2" />
      <circle cx="17" cy="6" r="2" />
    </>
  ),
  yoga: (
    <>
      <circle cx="12" cy="4" r="2" />
      <path d="M12 7v6M5 10l7 2 7-2M7 20l5-7 5 7" />
    </>
  ),
  dancing: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="16" r="2" />
    </>
  ),
  hiking: <path d="M3 20l6-10 4 6 3-4 5 8z" />,
  basketball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8" />
    </>
  ),
  soccer: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8l3.5 2.5-1.3 4H9.8l-1.3-4zM12 8V3.5M15.5 10.5l4-1.5M14.2 14.5l2.5 3.5M9.8 14.5l-2.5 3.5M8.5 10.5l-4-1.5" />
    </>
  ),
  tennis: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.5 5.8c3 2.5 3 9.9 0 12.4M18.5 5.8c-3 2.5-3 9.9 0 12.4" />
    </>
  ),
  jumprope: <path d="M6 3v6M18 3v6M6 9c0 10 12 10 12 0" />,
  rowing: <path d="M3 19h18M6 17L17 5M15 3l4 4" />,
  gardening: <path d="M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z" />,
  stretching: (
    <>
      <circle cx="12" cy="4" r="2" />
      <path d="M4 8l8 2 8-2M12 10v5l-4 6M12 15l4 6" />
    </>
  ),
  other: <path d="M3 12h4l3-7 4 14 3-7h4" />,
}

type Props = {
  name: ActivityIconName
  size?: number
}

export function ActivityIcon({ name, size = 20 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name] ?? PATHS.other}
    </svg>
  )
}