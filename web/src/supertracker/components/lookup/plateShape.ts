// MyPlate drawing in a 310 by 300 box: four sections and the dairy cup.

export type PlateKey = 'fruit' | 'grain' | 'veg' | 'prot' | 'dairy'

export type PlateGroup = {
  key: PlateKey
  name: string
  eaten: number
  goal: number
  unit: string
}

export type PlateTone = { fill: string; dark: string; band: string; tint: string }
type TextSpot = { x: number; y: number; size: number; max: number }

export const PLATE_KEYS: PlateKey[] = ['fruit', 'grain', 'veg', 'prot', 'dairy']
export const PLATE_BOX = '0 0 310 300'
export const PLATE_PX = 420
export const PLATE_SCALE = PLATE_PX / 310

export const PLATE_TONES: Record<PlateKey, PlateTone> = {
  fruit: { fill: '#d63a2f', dark: '#8f1f18', band: '#f2909f', tint: '#f8dad6' },
  grain: { fill: '#c8650c', dark: '#8a4306', band: '#f3b46e', tint: '#f6e0cb' },
  veg: { fill: '#3f8f24', dark: '#1f5f14', band: '#9fcf5a', tint: '#dcebd3' },
  prot: { fill: '#5b3f95', dark: '#36245e', band: '#a993d8', tint: '#e3dcf0' },
  dairy: { fill: '#2f7fc4', dark: '#1d5a91', band: '#8fc4ef', tint: '#d7e6f5' },
}

export const SECTION_PATHS: Record<Exclude<PlateKey, 'dairy'>, string> = {
  fruit: 'M33.9 131.25 L119.2 131.25 Q126.25 131.25 126.25 124.2 L126.25 65.0 A100 100 0 0 0 33.9 131.25 Z',
  grain: 'M226.7 181.25 L140.8 181.25 Q133.75 181.25 133.75 174.2 L133.75 65.2 A100 100 0 0 1 226.7 181.25 Z',
  veg: 'M31.5 138.75 L119.2 138.75 Q126.25 138.75 126.25 145.8 L126.25 265.0 A100 100 0 0 1 31.5 138.75 Z',
  prot: 'M225.1 188.75 L140.8 188.75 Q133.75 188.75 133.75 195.8 L133.75 264.8 A100 100 0 0 0 225.1 188.75 Z',
}

export const CUP = { cx: 261, cy: 66, r: 27 }

export const LABELS: Record<PlateKey, { name: TextSpot; amount: TextSpot }> = {
  fruit: { name: { x: 95.2, y: 102, size: 11.5, max: 42.8 }, amount: { x: 86.7, y: 117, size: 8.5, max: 59.7 } },
  grain: { name: { x: 174.8, y: 129.8, size: 13.5, max: 50.2 }, amount: { x: 174.8, y: 144.8, size: 9.5, max: 61.6 } },
  veg: { name: { x: 82.6, y: 191.5, size: 11, max: 68.2 }, amount: { x: 82.6, y: 206.5, size: 9.5, max: 66.7 } },
  prot: { name: { x: 174.1, y: 212, size: 13.5, max: 58.6 }, amount: { x: 168.1, y: 227, size: 9, max: 48.6 } },
  dairy: { name: { x: 261, y: 65, size: 11.5, max: 40 }, amount: { x: 261, y: 77, size: 9, max: 40 } },
}

export const CARD_SPOTS: Record<PlateKey, { x: number; y: number }> = {
  fruit: { x: 88, y: 110 },
  grain: { x: 176, y: 128 },
  veg: { x: 82, y: 200 },
  prot: { x: 176, y: 214 },
  dairy: { x: 261, y: 66 },
}

export function plateRatio(group: PlateGroup): number {
  if (group.goal <= 0) return 0
  return Math.min(1, Math.max(0, group.eaten / group.goal))
}

export function formatAmount(n: number): string {
  return String(Math.round(n * 10) / 10)
}