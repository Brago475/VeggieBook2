-- SuperTracker2 My Journal: how the day went.
-- Adds one nullable column to st2_journal_entry; existing rows keep null.
-- Nothing is removed or changed.

ALTER TABLE st2_journal_entry
    ADD COLUMN IF NOT EXISTS mood text NULL
    CHECK (mood IS NULL OR mood IN ('rough', 'low', 'okay', 'good', 'great'));