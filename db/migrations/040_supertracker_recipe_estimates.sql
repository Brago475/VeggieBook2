-- SuperTracker2: recipe estimates. Each VeggieBook ingredient line is matched
-- to a USDA food and a weight in grams; a recipe's estimate per serving is the
-- total of its counted lines divided by its servings. Rows are loaded from
-- db/supertracker/recipe_estimates.sql. VeggieBook recipe tables are only
-- referenced, never changed.

BEGIN;

CREATE TABLE st2_recipe_estimate (
    recipe_id  integer      PRIMARY KEY REFERENCES recipe (id),
    servings   numeric(5,2) CHECK (servings > 0),
    status     text         NOT NULL CHECK (status IN ('ready', 'review', 'none')),
    note       text
);

CREATE TABLE st2_recipe_line (
    recipe_id  integer      NOT NULL REFERENCES st2_recipe_estimate (recipe_id),
    position   integer      NOT NULL,
    food_id    integer      REFERENCES st2_food (id),
    grams      numeric(8,2) CHECK (grams >= 0),
    counted    boolean      NOT NULL,
    status     text         NOT NULL CHECK (status IN ('matched', 'assumed', 'optional', 'skip', 'review')),
    note       text,
    PRIMARY KEY (recipe_id, position),
    CHECK (NOT counted OR (food_id IS NOT NULL AND grams IS NOT NULL))
);

COMMIT;