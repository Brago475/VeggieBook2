-- SuperTracker2: log a VeggieBook recipe on a day. A food entry now points
-- to exactly one of a USDA food, a custom food or a recipe. For a recipe,
-- quantity is servings and grams is the counted ingredient weight for those
-- servings. Only st2_food_entry is changed; no rows are touched.

BEGIN;

ALTER TABLE st2_food_entry ADD COLUMN recipe_id integer REFERENCES st2_recipe_estimate (recipe_id);
ALTER TABLE st2_food_entry DROP CONSTRAINT st2_food_entry_one_food;
ALTER TABLE st2_food_entry ADD CONSTRAINT st2_food_entry_one_food
    CHECK (num_nonnulls(food_id, custom_food_id, recipe_id) = 1);

COMMIT;