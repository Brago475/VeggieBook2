import { useId, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { CUP, LABELS, PLATE_BOX, PLATE_TONES, SECTION_PATHS, formatAmount, type PlateGroup, type PlateKey } from './plateShape'

// SVG pieces of the plate. Each piece is drawn inside PlateSvg.

type Paint = { fill: string; stroke?: string; strokeWidth?: number; clipPath?: string }
type Spot = { x: number; y: number; size: number; max: number }

export function PlateSvg({ label, decorative, children }: { label?: string; decorative?: boolean; children: ReactNode }) {
  return (
    <svg
      className="st2-plate-svg"
      viewBox={PLATE_BOX}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
    >
      {children}
    </svg>
  )
}

function Shape({ k, paint }: { k: PlateKey; paint: Paint }) {
  if (k === 'dairy') return <circle cx={CUP.cx} cy={CUP.cy} r={CUP.r} {...paint} />
  return <path d={SECTION_PATHS[k]} strokeLinejoin="round" {...paint} />
}

export function PlateRim() {
  return (
    <g>
      <line x1="128" y1="165" x2="261" y2="66" stroke="#dcdedb" strokeWidth="34" strokeLinecap="round" />
      <circle cx="128" cy="165" r="119.5" fill="#dcdedb" />
      <circle cx="261" cy="66" r="41.5" fill="#dcdedb" />
      <line x1="128" y1="165" x2="261" y2="66" stroke="#ffffff" strokeWidth="31" strokeLinecap="round" />
      <circle cx="128" cy="165" r="118" fill="#ffffff" />
      <circle cx="261" cy="66" r="40" fill="#ffffff" />
      <circle cx="128" cy="165" r="114.5" fill="#f2f3f1" stroke="#d3d6d2" strokeWidth="1.5" />
      <circle cx="128" cy="165" r="104" fill="#ffffff" stroke="#e1e4e0" strokeWidth="1" />
      <circle cx="261" cy="66" r="39" fill="#f2f3f1" stroke="#d3d6d2" strokeWidth="1.5" />
      <circle cx="261" cy="66" r="31" fill="#ffffff" stroke="#e1e4e0" strokeWidth="1" />
    </g>
  )
}

export function PlateSilhouette({ color }: { color: string }) {
  return (
    <g>
      <line x1="128" y1="165" x2="261" y2="66" stroke={color} strokeWidth="34" strokeLinecap="round" />
      <circle cx="128" cy="165" r="119.5" fill={color} />
      <circle cx="261" cy="66" r="41.5" fill={color} />
    </g>
  )
}

export function SectionShape({ k }: { k: PlateKey }) {
  const id = `st2-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const tone = PLATE_TONES[k]
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <Shape k={k} paint={{ fill: '#000000' }} />
        </clipPath>
      </defs>
      <Shape k={k} paint={{ fill: tone.fill }} />
      <Shape k={k} paint={{ fill: 'none', stroke: tone.band, strokeWidth: k === 'dairy' ? 12 : 14, clipPath: `url(#${id})` }} />
      <Shape k={k} paint={{ fill: 'none', stroke: tone.dark, strokeWidth: 2.5 }} />
    </g>
  )
}

export function SectionSilhouette({ k, color }: { k: PlateKey; color: string }) {
  return <Shape k={k} paint={{ fill: color }} />
}

function FitText({ text, spot, weight }: { text: string; spot: Spot; weight: number }) {
  const width = Math.min(text.length * spot.size * 0.58, spot.max)
  return (
    <text
      x={spot.x}
      y={spot.y}
      textAnchor="middle"
      fontSize={spot.size}
      fontWeight={weight}
      fill="#ffffff"
      textLength={width}
      lengthAdjust="spacingAndGlyphs"
    >
      {text}
    </text>
  )
}

export function SectionLabel({ group }: { group: PlateGroup }) {
  const L = useStrings(ST_LOOKUP)
  const spot = LABELS[group.key]
  const unit = group.key === 'dairy' ? '' : group.unit
  const amount = L.amount(formatAmount(group.eaten), formatAmount(group.goal), unit)
  return (
    <g>
      <FitText text={group.name} spot={spot.name} weight={700} />
      <FitText text={amount} spot={spot.amount} weight={500} />
    </g>
  )
}