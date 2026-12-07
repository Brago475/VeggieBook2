-- 049: status, start time and part of day for activity entries.
-- Add only. Existing entries become 'done', which is what they were.

BEGIN;

ALTER TABLE st2_activity_entry
    ADD COLUMN IF NOT EXISTS status      text NOT NULL DEFAULT 'done',
    ADD COLUMN IF NOT EXISTS started_at  timestamptz,
    ADD COLUMN IF NOT EXISTS part_of_day text;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'st2_activity_entry_status_check') THEN
        ALTER TABLE st2_activity_entry
            ADD CONSTRAINT st2_activity_entry_status_check
            CHECK (status IN ('done', 'active', 'planned'));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'st2_activity_entry_started_check') THEN
        ALTER TABLE st2_activity_entry
            ADD CONSTRAINT st2_activity_entry_started_check
            CHECK (status <> 'active' OR started_at IS NOT NULL);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'st2_activity_entry_part_of_day_check') THEN
        ALTER TABLE st2_activity_entry
            ADD CONSTRAINT st2_activity_entry_part_of_day_check
            CHECK (part_of_day IS NULL OR part_of_day IN ('morning', 'afternoon', 'evening'));
    END IF;
END $$;

COMMIT;