import type { KeyboardEvent } from 'react'
import { LOOKUP } from '../../../strings/lookup'
import { PlateSvg, SectionLabel, SectionShape, SectionSilhouette } from './plateParts'
import { PLATE_TONES, type PlateGroup } from './plateShape'

// One plate section raised as a block: stacked layers up to its height,
// then the section on top. The top is the clickable part.

const STEP = 4

type Props = {
  group: PlateGroup
  height: number
  lift: number
  selected: boolean
  onPick: (fromKey: boolean) => void
}

export function RisingSection({ group, height, lift, selected, onPick }: Props) {
  const levels: number[] = []
  for (let z = 0; z < height; z += STEP) levels.push(z)
  const raised = height > 0 || lift > 0

  function onKey(e: KeyboardEvent<SVGGElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onPick(true)
  }

  return (
    <>
      {levels.map((z) => (
        <div key={z} className="stw-plate-layer" style={{ transform: `translateZ(${z}px)` }}>
          <PlateSvg decorative>
            <SectionSilhouette k={group.key} color={PLATE_TONES[group.key].dark} />
          </PlateSvg>
        </div>
      ))}
      <div
        className="stw-plate-layer stw-plate-top"
        style={{ transform: `translateZ(${height + lift + 2}px)`, opacity: raised ? 1 : 0 }}
      >
        <PlateSvg>
          <g
            className="stw-plate-hit"
            role="button"
            tabIndex={0}
            aria-label={LOOKUP.showFoods(group.name)}
            aria-pressed={selected}
            onClick={() => onPick(false)}
            onKeyDown={onKey}
          >
            <SectionShape k={group.key} />
            <SectionLabel group={group} />
          </g>
        </PlateSvg>
      </div>
    </>
  )
}