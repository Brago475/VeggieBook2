-- SuperTracker2: My Top 5 Goals. st2_goal holds each account's goals, a
-- preset (preset_key, see api/SuperTracker/GoalCatalog.cs) or its own text
-- (custom_text). st2_goal_check holds the days tapped for goals checked by
-- hand. Nothing is deleted: goals move to completed or removed, and an
-- untapped day sets removed_at. Only st2_ tables are created.

BEGIN;

CREATE TABLE st2_goal (
    id            bigserial   PRIMARY KEY,
    user_id       uuid        NOT NULL REFERENCES app_user (id),
    preset_key    text        CHECK (preset_key IS NULL OR char_length(preset_key) BETWEEN 1 AND 40),
    custom_text   text        CHECK (custom_text IS NULL OR char_length(custom_text) BETWEEN 1 AND 80),
    status        text        NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'removed')),
    created_at    timestamptz NOT NULL DEFAULT now(),
    completed_at  timestamptz,
    removed_at    timestamptz,
    CHECK ((preset_key IS NULL) <> (custom_text IS NULL))
);

CREATE INDEX st2_goal_user_status_idx ON st2_goal (user_id, status);

CREATE UNIQUE INDEX st2_goal_user_preset_idx
    ON st2_goal (user_id, preset_key)
    WHERE status = 'active' AND preset_key IS NOT NULL;

CREATE TABLE st2_goal_check (
    id          bigserial   PRIMARY KEY,
    goal_id     bigint      NOT NULL REFERENCES st2_goal (id),
    checked_on  date        NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    removed_at  timestamptz
);

CREATE UNIQUE INDEX st2_goal_check_day_idx
    ON st2_goal_check (goal_id, checked_on)
    WHERE removed_at IS NULL;

COMMIT;