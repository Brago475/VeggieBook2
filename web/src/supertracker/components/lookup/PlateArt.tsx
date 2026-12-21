import type { ReactNode } from 'react'

// Faint foods from the five groups scattered behind the plate, each in its
// group's plate color. Positions come from a fixed seed, so they are the
// same on every visit.

const W = 640
const H = 720
const COUNT = 96
const MIN_GAP = 56

type Item = { x: number; y: number; size: number; rot: number; color: string; icon: ReactNode }

const GROUPS: { color: string; icons: ReactNode[] }[] = [
  {
    color: '#3f8f24',
    icons: [
      <>
        <path d="M14 10 5 19c-1 1-2 0-1-1l9-9" />
        <path d="M10 7a4 4 0 0 1 7 7" />
        <path d="M15 4l1 3M20 9l-3-1M18 3l-1 3" />
      </>,
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="15" cy="8" r="3" />
        <circle cx="12" cy="5" r="3" />
        <path d="M12 11v9M9 20h6M10 11l2 3 2-3" />
      </>,
      <>
        <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" />
        <path d="M5 19 13 11" />
      </>,
      <>
        <circle cx="12" cy="13" r="7" />
        <path d="M9 6l3 2 3-2M12 8V5" />
      </>,
    ],
  },
  {
    color: '#d63a2f',
    icons: [
      <>
        <path d="M12 7c-3-2-8-1-8 5 0 5 3 9 5 9 1 0 2-.6 3-.6s2 .6 3 .6c2 0 5-4 5-9 0-6-5-7-8-5z" />
        <path d="M12 7c0-2 1-4 3-4" />
      </>,
      <path d="M12 4c-2 0-2 3-2 5-3 2-4 5-4 7a6 6 0 0 0 12 0c0-2-1-5-4-7 0-2 0-5-2-5z" />,
      <path d="M4 6c2 9 9 13 16 10-6-1-11-5-13-11z" />,
      <>
        <circle cx="9" cy="10" r="2.5" />
        <circle cx="15" cy="10" r="2.5" />
        <circle cx="12" cy="14" r="2.5" />
        <circle cx="12" cy="19" r="2.5" />
        <path d="M12 7V4l3-1" />
      </>,
      <>
        <circle cx="7" cy="17" r="3" />
        <circle cx="16" cy="18" r="3" />
        <path d="M7 14c1-5 4-9 9-10M16 15c0-4-1-8 0-11" />
      </>,
    ],
  },
  {
    color: '#c8650c',
    icons: [
      <path d="M5 10a4 4 0 0 1 3-6h8a4 4 0 0 1 3 6v10H5z" />,
      <path d="M12 21V8M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zM12 12c-2-1-4-1-5 1 2 1 4 1 5-1zM12 12c2-1 4-1 5 1-2 1-4 1-5-1zM12 16c-2-1-4-1-5 1 2 1 4 1 5-1zM12 16c2-1 4-1 5 1-2 1-4 1-5-1z" />,
      <>
        <path d="M3 12h18a9 9 0 0 1-18 0z" />
        <path d="M7 12c0-3 2-5 5-5s5 2 5 5" />
      </>,
    ],
  },
  {
    color: '#5b3f95',
    icons: [
      <path d="M12 3c-4 0-7 6-7 11a7 7 0 0 0 14 0c0-5-3-11-7-11z" />,
      <>
        <path d="M3 12c3-4 8-6 13-3l5-3v12l-5-3c-5 3-10 1-13-3z" />
        <circle cx="8" cy="11" r=".8" />
      </>,
      <path d="M15 4a5 5 0 0 1 3 9l-4 1-4 4a2 2 0 1 1-3-3l4-4 1-4a5 5 0 0 1 3-3z" />,
      <path d="M8 4c4 0 4 4 7 5s4 5 1 8-8 3-11-1-1-12 3-12z" />,
    ],
  },
  {
    color: '#2f7fc4',
    icons: [
      <>
        <path d="M9 3h6v3l2 4v10H7V10l2-4z" />
        <path d="M7 13h10" />
      </>,
      <>
        <path d="M3 17 18 7l3 3v7z" />
        <path d="M3 17h18" />
        <circle cx="12" cy="14" r="1" />
      </>,
      <>
        <path d="M6 8h12l-1.5 12h-9z" />
        <path d="M5 5h14v3H5z" />
      </>,
    ],
  },
]

function seeded(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function layout(): Item[] {
  const rand = seeded(7)
  const items: Item[] = []
  for (let tries = 0; items.length < COUNT && tries < 8000; tries++) {
    const x = 14 + rand() * (W - 28)
    const y = 14 + rand() * (H - 28)
    if (items.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < MIN_GAP * MIN_GAP)) continue
    const group = GROUPS[items.length % GROUPS.length]
    items.push({
      x,
      y,
      size: 22 + rand() * 12,
      rot: -30 + rand() * 60,
      color: group.color,
      icon: group.icons[Math.floor(rand() * group.icons.length)],
    })
  }
  return items
}

const ITEMS = layout()

export function PlateArt() {
  return (
    <svg
      className="st2-plate-art"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeOpacity={0.22}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ITEMS.map((it, i) => {
        const scale = it.size / 24
        return (
          <g
            key={i}
            transform={`translate(${it.x.toFixed(0)} ${it.y.toFixed(0)}) rotate(${it.rot.toFixed(0)}) scale(${scale.toFixed(2)}) translate(-12 -12)`}
            stroke={it.color}
            strokeWidth={(1.8 / scale).toFixed(2)}
          >
            {it.icon}
          </g>
        )
      })}
    </svg>
  )
}