import type { FoodTone } from '../../utils/foodCategories'
import { GroupIcon } from '../common/GroupIcons'

// Icon for a food's group on Look up cards. Placeholder set until the
// Phosphor icon update.

export function FoodToneIcon({ tone }: { tone: FoodTone }) {
  if (tone === 'vegetables' || tone === 'fruits' || tone === 'dairy') return <GroupIcon name={tone} />
  if (tone === 'grains') return <GroupIcon name="wholeGrains" />

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {tone === 'protein' ? (
        <path d="M15 3a6 6 0 0 1 0 12c-1 0-1.6-.2-2.3-.5l-4.2 4.2a2 2 0 1 1-3.2-2l4.2-4.2C9.2 11.8 9 11 9 10a6 6 0 0 1 6-7z" />
      ) : (
        <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10" />
      )}
    </svg>
  )
}