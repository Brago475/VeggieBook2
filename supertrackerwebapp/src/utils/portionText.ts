import { servings } from '@web/supertracker/utils/format'

// Text for an amount of a portion, like "½ cup" or "2 cups, sliced". A
// portion that starts with a number ("1/2 cup") is multiplied out. Sizes and
// short units ("large", "oz") are not made plural, and "(s)" becomes "s" or
// goes away.

const NO_PLURAL = new Set([
  'oz',
  'fl oz',
  'lb',
  'g',
  'tbsp',
  'tsp',
  'large',
  'medium',
  'small',
  'extra large',
  'jumbo',
  'whole',
])

function lead(desc: string): { n: number; rest: string } {
  const frac = /^(\d+)\/(\d+)\s+(.*)$/.exec(desc)
  if (frac) return { n: Number(frac[1]) / Number(frac[2]), rest: frac[3] }
  const num = /^(\d+(?:\.\d+)?)\s+(.*)$/.exec(desc)
  if (num) return { n: Number(num[1]), rest: num[2] }
  return { n: 1, rest: desc }
}

function plural(text: string): string {
  if (text.includes('(s)')) return text.replace(/\(s\)/g, 's')
  const cut = text.search(/[,(]/)
  const head = (cut < 0 ? text : text.slice(0, cut)).trimEnd()
  const tail = text.slice(head.length)
  const last = (head.split(' ').pop() ?? '').toLowerCase()
  if (head.length < 3 || NO_PLURAL.has(head.toLowerCase()) || NO_PLURAL.has(last) || /s$/i.test(head)) return text
  if (/[^aeiou]y$/i.test(head)) return `${head.slice(0, -1)}ies${tail}`
  if (/(ch|sh|x)$/i.test(head)) return `${head}es${tail}`
  return `${head}s${tail}`
}

export function portionAmount(amount: number, description: string): string {
  const { n, rest } = lead(description.trim())
  const value = Math.round(amount * n * 100) / 100
  return `${servings(value)} ${value > 1 ? plural(rest) : rest.replace(/\(s\)/g, '')}`
}