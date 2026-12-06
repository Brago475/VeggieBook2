-- SuperTracker2: activity details. st2_my_activity is each account's own
-- activity list in the order it chose. st2_activity_set holds the exercises
-- of a strength entry. st2_activity_entry gains distance and a progress note.
-- Removing sets removed_at; rows are never deleted. Only st2_ tables change.

BEGIN;

CREATE TABLE st2_my_activity (
    id           bigserial   PRIMARY KEY,
    user_id      uuid        NOT NULL REFERENCES app_user (id),
    activity_id  integer     NOT NULL REFERENCES st2_activity (id),
    position     smallint    NOT NULL DEFAULT 0,
    created_at   timestamptz NOT NULL DEFAULT now(),
    removed_at   timestamptz
);

CREATE UNIQUE INDEX st2_my_activity_user_activity_idx
    ON st2_my_activity (user_id, activity_id)
    WHERE removed_at IS NULL;

ALTER TABLE st2_activity_entry
    ADD COLUMN distance       numeric(6,2) CHECK (distance IS NULL OR (distance > 0 AND distance <= 1000)),
    ADD COLUMN distance_unit  text         CHECK (distance_unit IS NULL OR distance_unit IN ('mi', 'laps')),
    ADD COLUMN note           text         NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
    ADD COLUMN updated_at     timestamptz;

CREATE TABLE st2_activity_set (
    id          bigserial    PRIMARY KEY,
    entry_id    bigint       NOT NULL REFERENCES st2_activity_entry (id),
    position    smallint     NOT NULL,
    exercise    text         NOT NULL CHECK (char_length(exercise) BETWEEN 1 AND 60),
    sets        smallint     NOT NULL CHECK (sets BETWEEN 1 AND 50),
    reps        smallint     NOT NULL CHECK (reps BETWEEN 1 AND 500),
    weight_lb   numeric(6,1) NOT NULL DEFAULT 0 CHECK (weight_lb BETWEEN 0 AND 2000),
    removed_at  timestamptz
);

CREATE INDEX st2_activity_set_entry_idx ON st2_activity_set (entry_id);

COMMIT;