import { apiFetch } from '../../../utils/api'

// SuperTracker2 My Journal endpoints (api/SuperTracker/JournalController.cs).
// One private note per day with optional tags and mood. Not research tracked.

export const JOURNAL_TAGS = ['hungry', 'full', 'tired', 'stressed', 'energized', 'ate-out', 'celebration'] as const

export type JournalTag = (typeof JOURNAL_TAGS)[number]

export const MOODS = ['rough', 'low', 'okay', 'good', 'great'] as const

export type Mood = (typeof MOODS)[number]

export const MAX_NOTE = 1000

export type JournalEntry = {
  date: string
  note: string
  tags: JournalTag[]
  mood: Mood | null
  updatedAt: string
}

export type JournalDay = {
  date: string
  entry: JournalEntry | null
}

export function getJournalDay(date: string): Promise<JournalDay> {
  return apiFetch<JournalDay>(`/supertracker/journal/${date}`)
}

// Newest first.
export function getJournalRange(from: string, to: string): Promise<JournalEntry[]> {
  return apiFetch<JournalEntry[]>(`/supertracker/journal?from=${from}&to=${to}`)
}

// mood: left out keeps the saved mood; null clears it.
export function saveJournal(date: string, note: string, tags: JournalTag[], mood?: Mood | null): Promise<JournalDay> {
  const body: { note: string; tags: JournalTag[]; mood?: string } = { note, tags }
  if (mood !== undefined) body.mood = mood ?? ''
  return apiFetch<JournalDay>(`/supertracker/journal/${date}`, { method: 'PUT', body })
}

export function clearJournal(date: string): Promise<void> {
  return apiFetch<void>(`/supertracker/journal/${date}`, { method: 'DELETE' })
}