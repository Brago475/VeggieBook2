import type { Goal } from '../api/goals/goalsApi'
import { count, servings } from './format'

// Goal wording and weekly summaries. Food group targets show as servings
// (2½); grams, milligrams and calories as whole numbers.

const SERVING_GOALS = ['vegetables', 'fruits', 'dairy', 'whole-grains']

type Words = {
  goals: Record<string, string>
  of: string
  minutes: string
  muscleDays: string
}

export function goalTitle(
  words: Words,
  presetKey: string | null,
  customText: string | null,
  target: number | null,
): string {
  if (customText) return customText
  if (!presetKey) return ''
  const template = words.goals[presetKey] ?? ''
  if (target === null) return template
  const n = SERVING_GOALS.includes(presetKey) ? servings(target) : count(target)
  return template.replace('{n}', n)
}

// "3 of 7 days" for daily goals, "60 of 150 minutes" for weekly ones.
export function goalSummary(words: Words, goal: Goal, daysWord: string): string {
  if (goal.week) {
    const unit = goal.presetKey === 'muscle-days' ? words.muscleDays : words.minutes
    return `${count(goal.week.have)} ${words.of} ${goal.week.goal} ${unit}`
  }
  return `${goal.daysMet} ${words.of} 7 ${daysWord}`
}