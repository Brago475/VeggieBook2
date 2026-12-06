// Color stages for progress toward a goal. Under 50% is low, 50 to 84%
// is mid, 85% and up is near, and above the top of the range is over.

export type Stage = 'low' | 'mid' | 'near' | 'over'

export function stage(have: number, min: number, max: number = min): Stage {
  if (max > 0 && have > max) return 'over'
  const share = min > 0 ? have / min : 0
  if (share >= 0.85) return 'near'
  if (share >= 0.5) return 'mid'
  return 'low'
}

export function percent(have: number, goal: number): number {
  if (goal <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((have / goal) * 100)))
}