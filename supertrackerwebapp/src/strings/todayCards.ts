import type { JournalTag, Mood } from '@web/supertracker/api/journal/journalApi'

// Text for the desktop journal card, the Move day timeline and This week by
// activity.

export const JOURNAL_CARD = {
  title: 'My Journal',
  howWasToday: 'How was today?',
  prompt: 'What went well today?',
  placeholder: 'What went well today?',
  addEntry: 'Add entry',
  editEntry: 'Edit entry',
  save: 'Save',
  cancel: 'Cancel',
  loadFailed: "Your journal couldn't load.",
  saveFailed: "That didn't save. Try again.",
}

export const MOOD_LABELS: Record<Mood, string> = {
  rough: 'Rough',
  low: 'Low',
  okay: 'Okay',
  good: 'Good',
  great: 'Great',
}

export const MOOD_DOTS: Record<Mood, string> = {
  rough: '#e4e6e3',
  low: '#d6efcd',
  okay: '#a9d89b',
  good: '#50ad3d',
  great: '#2f8a2a',
}

export const TAG_LABELS: Record<JournalTag, string> = {
  hungry: 'Hungry',
  full: 'Full',
  tired: 'Tired',
  stressed: 'Stressed',
  energized: 'Energized',
  'ate-out': 'Ate out',
  celebration: 'Celebration',
}

export const MOVE_DAY = {
  running: 'Running',
  notStarted: 'Not started',
  done: 'Done',
  anytime: 'Anytime',
  since: 'Since',
}

export const WEEK_TYPES = {
  title: 'This week by activity',
  time: 'time',
  times: 'times',
  inProgress: 'In progress',
  planned: 'Planned',
  realMinutes: 'Real minutes. The Move total counts vigorous minutes twice.',
}