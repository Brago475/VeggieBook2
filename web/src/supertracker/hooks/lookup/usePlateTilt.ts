import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

// Turns the 3D plate: drag with the mouse or a finger, the arrow keys, or a
// preset view. A drag shorter than DRAG_MIN counts as a click. On open the
// plate starts flat, tilts into the graph view, then the sections rise
// (grow goes from 0 to 1). With reduced motion it opens in the graph view
// with the sections already up.

type View = { rx: number; rz: number; animate: boolean }
type Drag = { x: number; y: number; rx: number; rz: number }

const PRESETS = {
  flat: { rx: 0, rz: 0 },
  graph: { rx: 58, rz: -22 },
}
const FLAT: View = { ...PRESETS.flat, animate: false }
const GRAPH: View = { ...PRESETS.graph, animate: true }
const TILT_DELAY = 300
const GROW_DELAY = 800
const GROW_MS = 1400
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

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function usePlateTilt() {
  const [still] = useState(reducedMotion)
  const [view, setView] = useState<View>(() => (still ? { ...GRAPH, animate: false } : FLAT))
  const [grow, setGrow] = useState(still ? 1 : 0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  const moved = useRef(0)

  useEffect(() => {
    if (still) return
    const tilt = window.setTimeout(() => setView(GRAPH), TILT_DELAY)
    const start = performance.now() + GROW_DELAY
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / GROW_MS))
      setGrow(1 - Math.pow(1 - t, 3))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => {
      window.clearTimeout(tilt)
      cancelAnimationFrame(frame)
    }
  }, [still])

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
    setDragging(true)
    setView({ rx: clampTilt(d.rx - dy * 0.35), rz: d.rz + dx * 0.4, animate: false })
  }

  function onPointerEnd() {
    drag.current = null
    setDragging(false)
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
    grow,
    dragging,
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