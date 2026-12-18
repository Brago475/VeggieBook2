import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

// Turns the 3D plate: drag with the mouse or a finger, the arrow keys, or a
// preset view. A drag shorter than DRAG_MIN counts as a click.

type View = { rx: number; rz: number; animate: boolean }
type Drag = { x: number; y: number; rx: number; rz: number }

const START: View = { rx: 30, rz: -18, animate: true }
const PRESETS = {
  flat: { rx: 0, rz: 0 },
  graph: { rx: 60, rz: -22 },
}
const MAX_TILT = 72
const DRAG_MIN = 5
const KEYS: Record<string, [number, number] | undefined> = {
  ArrowUp: [6, 0],
  ArrowDown: [-6, 0],
  ArrowLeft: [0, -8],
  ArrowRight: [0, 8],
}

function clampTilt(rx: number): number {
  return Math.max(0, Math.min(MAX_TILT, rx))
}

export function usePlateTilt() {
  const [view, setView] = useState<View>(START)
  const drag = useRef<Drag | null>(null)
  const moved = useRef(0)

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, rx: view.rx, rz: view.rz }
    moved.current = 0
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    moved.current = Math.max(moved.current, Math.abs(dx) + Math.abs(dy))
    if (moved.current < DRAG_MIN) return
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
    setView({ rx: clampTilt(d.rx - dy * 0.35), rz: d.rz + dx * 0.4, animate: false })
  }

  function onPointerEnd() {
    drag.current = null
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = KEYS[e.key]
    if (!step) return
    e.preventDefault()
    setView((v) => ({ rx: clampTilt(v.rx + step[0]), rz: v.rz + step[1], animate: true }))
  }

  return {
    rx: view.rx,
    rz: view.rz,
    animate: view.animate,
    wasDrag: () => moved.current >= DRAG_MIN,
    show: (name: keyof typeof PRESETS) => setView({ ...PRESETS[name], animate: true }),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onKeyDown,
    },
  }
}