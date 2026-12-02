-- SuperTracker2: My Journal. One note per account per day with optional
-- tags (keys checked in api/SuperTracker/JournalController.cs). Clearing a
-- note sets cleared_at; rows are never deleted. Private to the account and
-- not research tracked. Only st2_ tables are created.

BEGIN;

CREATE TABLE st2_journal_entry (
    id          bigserial   PRIMARY KEY,
    user_id     uuid        NOT NULL REFERENCES app_user (id),
    entry_date  date        NOT NULL,
    note        text        NOT NULL DEFAULT '' CHECK (char_length(note) <= 1000),
    tags        text[]      NOT NULL DEFAULT '{}',
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    cleared_at  timestamptz
);

CREATE UNIQUE INDEX st2_journal_entry_user_day_idx
    ON st2_journal_entry (user_id, entry_date)
    WHERE cleared_at IS NULL;

COMMIT;