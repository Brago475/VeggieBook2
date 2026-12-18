import { Fragment } from 'react'
import { usePlateTilt } from '../../../hooks/usePlateTilt'
import { useStageFit } from '../../../hooks/useStageFit'
import { LOOKUP } from '../../../strings/lookup'
import { PlateRim, PlateSilhouette, PlateSvg, SectionLabel, SectionShape } from './plateParts'
import { formatAmount, plateRatio, type PlateGroup, type PlateKey } from './plateShape'
import { RisingSection } from './RisingSection'
import { ValueCard } from './ValueCard'
import '../../../styles/lookup/plate3d.css'

// Today's plate in 3D, scaled to fill its area. Tilting it back raises each
// section by its progress toward the plan; clicking a section selects it.

const MAX_RISE = 100
const LIFT = 18
const CARD_GAP = 14
const FIT_W = 460
const FIT_H = 440
const RIM = ['#d4d7d3', '#cfd2ce', '#cbcec9', '#c7cac5', '#c3c6c1', '#bfc2bd', '#bbbeb9']

type Props = {
  groups: PlateGroup[]
  selected: PlateKey | null
  onSelect: (key: PlateKey | null) => void
}

export function Plate3D({ groups, selected, onSelect }: Props) {
  const tilt = usePlateTilt()
  const fit = useStageFit(FIT_W, FIT_H)
  const rise = Math.max(0, Math.min(1, (tilt.rx - 36) / 22))
  const label = groups
    .map((g) => `${g.name} ${LOOKUP.amount(formatAmount(g.eaten), formatAmount(g.goal), g.unit)}`)
    .join(', ')

  function pick(key: PlateKey, fromKey: boolean) {
    if (!fromKey && tilt.wasDrag()) return
    onSelect(selected === key ? null : key)
  }

  const heights = groups.map((g) => Math.round(plateRatio(g) * MAX_RISE * rise))
  const transform = `rotateX(${tilt.rx}deg) rotateZ(${tilt.rz}deg) scale(${fit.scale})`

  return (
    <div className="stw-plate3d">
      <div
        ref={fit.ref}
        className="stw-plate-stage"
        role="group"
        tabIndex={0}
        aria-label={LOOKUP.stageLabel}
        {...tilt.handlers}
      >
        <div className={tilt.animate ? 'stw-plate-body is-anim' : 'stw-plate-body'} style={{ transform }}>
          {RIM.map((color, i) => (
            <div key={color} className="stw-plate-layer" style={{ transform: `translateZ(${-(i + 1) * 2.2}px)` }}>
              <PlateSvg decorative>
                <PlateSilhouette color={color} />
              </PlateSvg>
            </div>
          ))}
          <div
            className="stw-plate-layer"
            style={{ transform: 'translateZ(1px)', opacity: rise > 0 || selected ? 0.5 : 1 }}
          >
            <PlateSvg label={label}>
              <PlateRim />
              {groups.map((g) => (
                <Fragment key={g.key}>
                  <SectionShape k={g.key} />
                  <SectionLabel group={g} />
                </Fragment>
              ))}
            </PlateSvg>
          </div>
          <div className="stw-plate-raise">
            {groups.map((g, i) => (
              <RisingSection
                key={g.key}
                group={g}
                height={heights[i]}
                lift={selected === g.key ? LIFT : 0}
                selected={selected === g.key}
                onPick={(fromKey) => pick(g.key, fromKey)}
              />
            ))}
            {groups.map((g, i) => (
              <ValueCard
                key={g.key}
                group={g}
                z={heights[i] + (selected === g.key ? LIFT : 0) + CARD_GAP}
                rx={tilt.rx}
                rz={tilt.rz}
                shown={rise > 0.5}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="stw-plate-tools">
        <button type="button" className={rise === 0 ? 'stw-plate-view is-on' : 'stw-plate-view'} onClick={() => tilt.show('flat')}>
          {LOOKUP.flat}
        </button>
        <button type="button" className={rise > 0 ? 'stw-plate-view is-on' : 'stw-plate-view'} onClick={() => tilt.show('graph')}>
          {LOOKUP.graph}
        </button>
        <span className="stw-plate-hint">{LOOKUP.plateHint}</span>
      </div>
    </div>
  )
}