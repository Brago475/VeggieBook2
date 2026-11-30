-- SuperTracker2: physical activity. st2_activity is the activity list from
-- the original SuperTracker (loaded from db/supertracker/activities.sql).
-- st2_activity_entry holds what each account logged per day. Removing an
-- entry sets deleted_at; rows are never deleted. Only st2_ tables are created.

BEGIN;

CREATE TABLE st2_activity (
    id         integer      PRIMARY KEY,
    name       text         NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
    category   text         NOT NULL CHECK (category IN ('walking', 'conditioning', 'sports', 'home', 'occupation', 'other')),
    mets       numeric(4,1) NOT NULL CHECK (mets > 0),
    intensity  text         NOT NULL CHECK (intensity IN ('light', 'moderate', 'vigorous')),
    muscle     boolean      NOT NULL DEFAULT false,
    bone       boolean      NOT NULL DEFAULT false,
    position   smallint     NOT NULL,
    active     boolean      NOT NULL DEFAULT true
);

CREATE TABLE st2_activity_entry (
    id           bigserial   PRIMARY KEY,
    user_id      uuid        NOT NULL REFERENCES app_user (id),
    done_on      date        NOT NULL,
    activity_id  integer     NOT NULL REFERENCES st2_activity (id),
    minutes      smallint    NOT NULL CHECK (minutes BETWEEN 1 AND 1440),
    created_at   timestamptz NOT NULL DEFAULT now(),
    deleted_at   timestamptz
);

CREATE INDEX st2_activity_entry_user_day_idx ON st2_activity_entry (user_id, done_on);

COMMIT;