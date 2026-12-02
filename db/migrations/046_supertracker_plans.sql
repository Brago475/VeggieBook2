-- SuperTracker2: Food Planner. st2_plan_entry holds planned foods for a day,
-- kept apart from st2_food_entry so plans never count in the log, goals or
-- reports. Logging a meal copies its entries into st2_food_entry and sets
-- logged_at. st2_plan_hidden records days whose plan banner was hidden.
-- Removing an entry sets deleted_at; rows are never deleted. Only st2_
-- tables are created.

BEGIN;

CREATE TABLE st2_plan_entry (
    id              bigserial     PRIMARY KEY,
    user_id         uuid          NOT NULL REFERENCES app_user (id),
    plan_date       date          NOT NULL,
    meal            text          CHECK (meal IS NULL OR meal IN ('breakfast', 'lunch', 'dinner', 'snack')),
    food_id         integer,
    custom_food_id  bigint,
    recipe_id       integer,
    vegetable_key   text,
    portion         text          NOT NULL,
    quantity        numeric(7,2)  NOT NULL CHECK (quantity > 0),
    grams           numeric(9,2)  NOT NULL CHECK (grams > 0),
    created_at      timestamptz   NOT NULL DEFAULT now(),
    logged_at       timestamptz,
    deleted_at      timestamptz,
    CHECK (food_id IS NOT NULL OR custom_food_id IS NOT NULL OR recipe_id IS NOT NULL)
);

CREATE INDEX st2_plan_entry_user_day_idx ON st2_plan_entry (user_id, plan_date);

CREATE TABLE st2_plan_hidden (
    user_id    uuid        NOT NULL REFERENCES app_user (id),
    plan_date  date        NOT NULL,
    hidden_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, plan_date)
);

COMMIT;