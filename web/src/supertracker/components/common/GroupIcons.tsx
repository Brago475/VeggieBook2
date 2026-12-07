import type { ReactNode } from 'react'
import { GROUP_KEYS } from '../../utils/groups'

// Line icons for the five food groups (24 grid), shared by Nutrition facts
// and the website day panel.

export type GroupKey = (typeof GROUP_KEYS)[number]

const ICONS: Record<GroupKey, ReactNode> = {
  vegetables: <path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7" />,
  fruits: (
    <path d="M12 7c-2-2-7-1.5-7 4 0 5 3 9 5 9 1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-5.5-5-6-7-4zM12 7c0-2 1-3.5 3-4" />
  ),
  dairy: <path d="M8 3h8v3l2 3v12H6V9l2-3zM6 9h12" />,
  wholeGrains: (
    <path d="M12 21V8M12 8c-2-1-3-3-3-5 2 1 3 3 3 5zm0 0c2-1 3-3 3-5-2 1-3 3-3 5zM12 13c-2-1-4-1-5-3 2 0 4 1 5 3zm0 0c2-1 4-1 5-3-2 0-4 1-5 3zM12 18c-2-1-4-1-5-3 2 0 4 1 5 3zm0 0c2-1 4-1 5-3-2 0-4 1-5 3z" />
  ),
  healthyFats: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />,
}

export function GroupIcon({ name }: { name: GroupKey }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </svg>
  )
}