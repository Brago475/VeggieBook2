import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import { count, tenth } from '@web/supertracker/utils/format'

// Rows of the Compare table: both foods' values for one portion and which
// one is better. better 'high' means more is better, 'low' less, null no
// winner. Food group rows show only when either food has that group.
// Values are compared as shown, so equal-looking numbers have no winner.

export type CompareDef = {
  key: keyof Amounts
  label: string
  unit: string
  better: 'high' | 'low' | null
  whole: boolean
  group?: boolean
}

export type CompareRow = {
  key: string
  label: string
  a: string
  b: string
  win: 'a' | 'b' | null
}

const GROUP_MIN = 0.05

export function compareRows(a: Amounts | null, b: Amounts | null, defs: CompareDef[]): CompareRow[] {
  return defs
    .filter((d) => !d.group || (a?.[d.key] ?? 0) > GROUP_MIN || (b?.[d.key] ?? 0) > GROUP_MIN)
    .map((d) => {
      const round = (n: number) => (d.whole ? Math.round(n) : Math.round(n * 10) / 10)
      const fmt = (x: Amounts | null) =>
        x ? `${d.whole ? count(x[d.key]) : tenth(x[d.key])}${d.unit ? ` ${d.unit}` : ''}` : '-'
      let win: 'a' | 'b' | null = null
      if (a && b && d.better) {
        const av = round(a[d.key])
        const bv = round(b[d.key])
        if (av !== bv) win = (d.better === 'high') === av > bv ? 'a' : 'b'
      }
      return { key: d.key, label: d.label, a: fmt(a), b: fmt(b), win }
    })
}