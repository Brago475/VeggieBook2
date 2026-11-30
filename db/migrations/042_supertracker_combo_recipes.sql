-- SuperTracker2: combo items can hold a VeggieBook recipe, so a meal with a
-- recipe in it can be saved as a combo. An item now points to exactly one
-- of a USDA food, a custom food or a recipe. Only st2_combo_item is
-- changed; no rows are touched.

BEGIN;

ALTER TABLE st2_combo_item ADD COLUMN recipe_id integer REFERENCES st2_recipe_estimate (recipe_id);
ALTER TABLE st2_combo_item DROP CONSTRAINT st2_combo_item_one_food;
ALTER TABLE st2_combo_item ADD CONSTRAINT st2_combo_item_one_food
    CHECK (num_nonnulls(food_id, custom_food_id, recipe_id) = 1);

COMMIT;