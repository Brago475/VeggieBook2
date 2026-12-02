import { addDays } from './dates'

// Report ranges: up to 90 days, ending today or earlier, and no older than
// the 400 days the API accepts.

export const MAX_REPORT_DAYS = 90
const OLDEST_DAYS = 400
const DAY_MS = 86_400_000
const KEY = /^\d{4}-\d{2}-\d{2}$/

export type ReportRange = { from: string; to: string }

export function presetRange(days: number, today: string): ReportRange {
  return { from: addDays(today, -(days - 1)), to: today }
}

export function dayCount(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00`).getTime()
  const b = new Date(`${to}T00:00:00`).getTime()
  return Math.round((b - a) / DAY_MS) + 1
}

export function validRange(from: string, to: string, today: string): boolean {
  if (!KEY.test(from) || !KEY.test(to)) return false
  if (from > to || to > today || from < addDays(today, -OLDEST_DAYS)) return false
  return dayCount(from, to) <= MAX_REPORT_DAYS
}