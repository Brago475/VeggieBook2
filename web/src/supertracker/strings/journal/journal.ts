// SuperTracker2 My Journal. English only for now: es repeats en until the
// Spanish version is written.

const en = {
  title: 'Journal',
  howWasToday: 'How was today?',
  prompt: 'What went well today?',
  write: 'Write a note',
  edit: 'Edit',
  private: 'Only you can see this.',
  label: 'Your note',
  placeholder: 'What happened, how you felt, where you ate...',
  tagsLabel: 'Tags',
  save: 'Save',
  saving: 'Saving...',
  cancel: 'Cancel',
  clear: 'Clear note',
  loading: 'Loading...',
  loadFailed: 'Your note could not load.',
  moodFailed: "That didn't save. Try again.",
  errLong: 'Keep your note to 1,000 characters or fewer.',

  moods: {
    rough: 'Rough',
    low: 'Low',
    okay: 'Okay',
    good: 'Good',
    great: 'Great',
  } as Record<string, string>,

  tags: {
    hungry: 'Hungry',
    full: 'Full',
    tired: 'Tired',
    stressed: 'Stressed',
    energized: 'Energized',
    'ate-out': 'Ate out',
    celebration: 'Celebration',
  } as Record<string, string>,

  noteInRange: 'note in this range',
  notesInRange: 'notes in this range',
  noNotes: 'No notes in this range.',
}

export const ST_JOURNAL = { en, es: en }