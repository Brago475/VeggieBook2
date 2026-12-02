-- SuperTracker2: weekly weigh-in. One active weigh-in per account per week
-- (week_start is the Monday). Removing one sets deleted_at; rows are never
-- deleted. Only st2_ tables are created.

BEGIN;

CREATE TABLE st2_weigh_in (
    id          bigserial    PRIMARY KEY,
    user_id     uuid         NOT NULL REFERENCES app_user (id),
    week_start  date         NOT NULL CHECK (extract(isodow FROM week_start) = 1),
    weighed_on  date         NOT NULL,
    weight_kg   numeric(5,1) NOT NULL CHECK (weight_kg BETWEEN 30 AND 350),
    created_at  timestamptz  NOT NULL DEFAULT now(),
    updated_at  timestamptz  NOT NULL DEFAULT now(),
    deleted_at  timestamptz,
    CHECK (weighed_on BETWEEN week_start AND week_start + 6)
);

CREATE UNIQUE INDEX st2_weigh_in_user_week_idx
    ON st2_weigh_in (user_id, week_start)
    WHERE deleted_at IS NULL;

COMMIT;