using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// Database context for SuperTracker2 data only, kept apart from
// AccountsContext. Same rules: no EF migrations, snake_case names, and
// db/migrations is the source of truth. Hidden food, activity, my activity,
// activity set, weigh-in, goal day, plan and journal entries (deleted_at,
// removed_at or cleared_at set) are filtered out of every query. Goals are
// filtered by status in each query instead. The Vb* sets map VeggieBook
// tables for reading only; they are never saved through this context.

public class SuperTrackerContext(DbContextOptions<SuperTrackerContext> options) : DbContext(options)
{
    public DbSet<St2Profile> Profiles => Set<St2Profile>();
    public DbSet<St2TermsAcceptance> TermsAcceptances => Set<St2TermsAcceptance>();
    public DbSet<St2Food> Foods => Set<St2Food>();
    public DbSet<St2FoodName> FoodNames => Set<St2FoodName>();
    public DbSet<St2FoodPortion> FoodPortions => Set<St2FoodPortion>();
    public DbSet<St2FoodValue> FoodValues => Set<St2FoodValue>();
    public DbSet<St2Vegetable> Vegetables => Set<St2Vegetable>();
    public DbSet<St2FoodEntry> FoodEntries => Set<St2FoodEntry>();
    public DbSet<St2FavoriteFood> FavoriteFoods => Set<St2FavoriteFood>();
    public DbSet<St2Combo> Combos => Set<St2Combo>();
    public DbSet<St2ComboItem> ComboItems => Set<St2ComboItem>();
    public DbSet<St2CustomFood> CustomFoods => Set<St2CustomFood>();
    public DbSet<St2RecipeEstimate> RecipeEstimates => Set<St2RecipeEstimate>();
    public DbSet<St2RecipeLine> RecipeLines => Set<St2RecipeLine>();
    public DbSet<St2Activity> Activities => Set<St2Activity>();
    public DbSet<St2ActivityEntry> ActivityEntries => Set<St2ActivityEntry>();
    public DbSet<St2MyActivity> MyActivities => Set<St2MyActivity>();
    public DbSet<St2ActivitySet> ActivitySets => Set<St2ActivitySet>();
    public DbSet<St2WeighIn> WeighIns => Set<St2WeighIn>();
    public DbSet<St2Goal> Goals => Set<St2Goal>();
    public DbSet<St2GoalCheck> GoalChecks => Set<St2GoalCheck>();
    public DbSet<St2PlanEntry> PlanEntries => Set<St2PlanEntry>();
    public DbSet<St2PlanHidden> PlanHidden => Set<St2PlanHidden>();
    public DbSet<St2JournalEntry> JournalEntries => Set<St2JournalEntry>();
    public DbSet<VbRecipe> VbRecipes => Set<VbRecipe>();
    public DbSet<VbRecipePhoto> VbRecipePhotos => Set<VbRecipePhoto>();
    public DbSet<VbVegetable> VbVegetables => Set<VbVegetable>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<St2Profile>(e =>
        {
            e.ToTable("st2_profile");
            e.HasKey(x => x.UserId);
            e.Property(x => x.UserId).HasColumnName("user_id").ValueGeneratedNever();
            e.Property(x => x.Age).HasColumnName("age");
            e.Property(x => x.Sex).HasColumnName("sex");
            e.Property(x => x.HeightCm).HasColumnName("height_cm");
            e.Property(x => x.WeightKg).HasColumnName("weight_kg");
            e.Property(x => x.Activity).HasColumnName("activity");
            e.Property(x => x.Units).HasColumnName("units");
            e.Property(x => x.CalorieGoal).HasColumnName("calorie_goal");   // 033
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        });

        b.Entity<St2TermsAcceptance>(e =>
        {
            e.ToTable("st2_terms_acceptance");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.Version).HasColumnName("version");
            e.Property(x => x.AcceptedAt).HasColumnName("accepted_at");
        });

        // See db/migrations/034_supertracker_foods.sql.
        b.Entity<St2Food>(e =>
        {
            e.ToTable("st2_food");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            e.Property(x => x.FoodCode).HasColumnName("food_code");
            e.Property(x => x.Name).HasColumnName("name");
            e.Property(x => x.Categories).HasColumnName("categories");
        });

        b.Entity<St2FoodName>(e =>
        {
            e.ToTable("st2_food_name");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.Name).HasColumnName("name");
            e.Property(x => x.Priority).HasColumnName("priority");
        });

        b.Entity<St2FoodPortion>(e =>
        {
            e.ToTable("st2_food_portion");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.Description).HasColumnName("description");
            e.Property(x => x.Grams).HasColumnName("grams");
            e.Property(x => x.Increment).HasColumnName("increment");
            e.Property(x => x.IsDefault).HasColumnName("is_default");
        });

        b.Entity<St2FoodValue>(e =>
        {
            e.ToTable("st2_food_value");
            e.HasKey(x => x.FoodId);
            e.Property(x => x.FoodId).HasColumnName("food_id").ValueGeneratedNever();
            e.Property(x => x.VegTotal).HasColumnName("veg_total");
            e.Property(x => x.FruitTotal).HasColumnName("fruit_total");
            e.Property(x => x.DairyTotal).HasColumnName("dairy_total");
            e.Property(x => x.GrainWhole).HasColumnName("grain_whole");
            e.Property(x => x.OilsTsp).HasColumnName("oils_tsp");
            e.Property(x => x.AddedSugarG).HasColumnName("added_sugar_g");
            e.Property(x => x.Kcal).HasColumnName("kcal");
            e.Property(x => x.ProteinG).HasColumnName("protein_g");
            e.Property(x => x.FatG).HasColumnName("fat_g");
            e.Property(x => x.SatFatG).HasColumnName("sat_fat_g");
            e.Property(x => x.CarbsG).HasColumnName("carbs_g");
            e.Property(x => x.SugarsG).HasColumnName("sugars_g");
            e.Property(x => x.FiberG).HasColumnName("fiber_g");
            e.Property(x => x.SodiumMg).HasColumnName("sodium_mg");
            e.Property(x => x.PotassiumMg).HasColumnName("potassium_mg");
            e.Property(x => x.VitaminCMg).HasColumnName("vitamin_c_mg");
        });

        // See db/migrations/035 and 036.
        b.Entity<St2Vegetable>(e =>
        {
            e.ToTable("st2_vegetable");
            e.HasKey(x => x.Key);
            e.Property(x => x.Key).HasColumnName("key");
            e.Property(x => x.VegetableCode).HasColumnName("vegetable_code");
            e.Property(x => x.NameEn).HasColumnName("name_en");
            e.Property(x => x.NameEs).HasColumnName("name_es");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.CupGrams).HasColumnName("cup_grams");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.Active).HasColumnName("active");                   // 036
        });

        b.Entity<St2FoodEntry>(e =>
        {
            e.ToTable("st2_food_entry");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.EatenOn).HasColumnName("eaten_on");
            e.Property(x => x.Meal).HasColumnName("meal");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.CustomFoodId).HasColumnName("custom_food_id");    // 039
            e.Property(x => x.RecipeId).HasColumnName("recipe_id");             // 041
            e.Property(x => x.VegetableKey).HasColumnName("vegetable_key");
            e.Property(x => x.Portion).HasColumnName("portion");
            e.Property(x => x.Quantity).HasColumnName("quantity");
            e.Property(x => x.Grams).HasColumnName("grams");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.DeletedAt).HasColumnName("deleted_at");           // 037

            e.HasQueryFilter(x => x.DeletedAt == null);
        });

        // See db/migrations/037_supertracker_favorites.sql.
        b.Entity<St2FavoriteFood>(e =>
        {
            e.ToTable("st2_favorite_food");
            e.HasKey(x => new { x.UserId, x.FoodId });
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");
        });

        // See db/migrations/038, 039 and 042.
        b.Entity<St2Combo>(e =>
        {
            e.ToTable("st2_combo");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.Name).HasColumnName("name");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");

            e.HasMany(x => x.Items).WithOne().HasForeignKey(x => x.ComboId);
        });

        b.Entity<St2ComboItem>(e =>
        {
            e.ToTable("st2_combo_item");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.ComboId).HasColumnName("combo_id");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.CustomFoodId).HasColumnName("custom_food_id");    // 039
            e.Property(x => x.RecipeId).HasColumnName("recipe_id");             // 042
            e.Property(x => x.VegetableKey).HasColumnName("vegetable_key");
            e.Property(x => x.Portion).HasColumnName("portion");
            e.Property(x => x.Quantity).HasColumnName("quantity");
            e.Property(x => x.Grams).HasColumnName("grams");
        });

        // See db/migrations/039_supertracker_custom_foods.sql.
        b.Entity<St2CustomFood>(e =>
        {
            e.ToTable("st2_custom_food");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.Name).HasColumnName("name");
            e.Property(x => x.Serving).HasColumnName("serving");
            e.Property(x => x.ServingGrams).HasColumnName("serving_grams");
            e.Property(x => x.Kcal).HasColumnName("kcal");
            e.Property(x => x.ProteinG).HasColumnName("protein_g");
            e.Property(x => x.SatFatG).HasColumnName("sat_fat_g");
            e.Property(x => x.SodiumMg).HasColumnName("sodium_mg");
            e.Property(x => x.AddedSugarG).HasColumnName("added_sugar_g");
            e.Property(x => x.FiberG).HasColumnName("fiber_g");
            e.Property(x => x.Vegetables).HasColumnName("vegetables");
            e.Property(x => x.Fruits).HasColumnName("fruits");
            e.Property(x => x.Dairy).HasColumnName("dairy");
            e.Property(x => x.WholeGrains).HasColumnName("whole_grains");
            e.Property(x => x.HealthyFats).HasColumnName("healthy_fats");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");
        });

        // See db/migrations/040_supertracker_recipe_estimates.sql.
        b.Entity<St2RecipeEstimate>(e =>
        {
            e.ToTable("st2_recipe_estimate");
            e.HasKey(x => x.RecipeId);
            e.Property(x => x.RecipeId).HasColumnName("recipe_id").ValueGeneratedNever();
            e.Property(x => x.Servings).HasColumnName("servings");
            e.Property(x => x.Status).HasColumnName("status");
            e.Property(x => x.Note).HasColumnName("note");
        });

        b.Entity<St2RecipeLine>(e =>
        {
            e.ToTable("st2_recipe_line");
            e.HasKey(x => new { x.RecipeId, x.Position });
            e.Property(x => x.RecipeId).HasColumnName("recipe_id");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.Grams).HasColumnName("grams");
            e.Property(x => x.Counted).HasColumnName("counted");
            e.Property(x => x.Status).HasColumnName("status");
            e.Property(x => x.Note).HasColumnName("note");
        });

        // See db/migrations/043_supertracker_activities.sql.
        b.Entity<St2Activity>(e =>
        {
            e.ToTable("st2_activity");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            e.Property(x => x.Name).HasColumnName("name");
            e.Property(x => x.Category).HasColumnName("category");
            e.Property(x => x.Mets).HasColumnName("mets");
            e.Property(x => x.Intensity).HasColumnName("intensity");
            e.Property(x => x.Muscle).HasColumnName("muscle");
            e.Property(x => x.Bone).HasColumnName("bone");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.Active).HasColumnName("active");
        });

        b.Entity<St2ActivityEntry>(e =>
        {
            e.ToTable("st2_activity_entry");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.DoneOn).HasColumnName("done_on");
            e.Property(x => x.ActivityId).HasColumnName("activity_id");
            e.Property(x => x.Minutes).HasColumnName("minutes");
            e.Property(x => x.Distance).HasColumnName("distance");              // 048
            e.Property(x => x.DistanceUnit).HasColumnName("distance_unit");     // 048
            e.Property(x => x.Note).HasColumnName("note");                      // 048
            e.Property(x => x.Status).HasColumnName("status");                  // 049
            e.Property(x => x.StartedAt).HasColumnName("started_at");           // 049
            e.Property(x => x.PartOfDay).HasColumnName("part_of_day");          // 049
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at");           // 048
            e.Property(x => x.DeletedAt).HasColumnName("deleted_at");

            e.HasQueryFilter(x => x.DeletedAt == null);
        });

        // See db/migrations/048_supertracker_activity_details.sql.
        b.Entity<St2MyActivity>(e =>
        {
            e.ToTable("st2_my_activity");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.ActivityId).HasColumnName("activity_id");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");

            e.HasQueryFilter(x => x.RemovedAt == null);
        });

        b.Entity<St2ActivitySet>(e =>
        {
            e.ToTable("st2_activity_set");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.EntryId).HasColumnName("entry_id");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.Exercise).HasColumnName("exercise");
            e.Property(x => x.Sets).HasColumnName("sets");
            e.Property(x => x.Reps).HasColumnName("reps");
            e.Property(x => x.WeightLb).HasColumnName("weight_lb");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");

            e.HasQueryFilter(x => x.RemovedAt == null);
        });

        // See db/migrations/044_supertracker_weigh_ins.sql.
        b.Entity<St2WeighIn>(e =>
        {
            e.ToTable("st2_weigh_in");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.WeekStart).HasColumnName("week_start");
            e.Property(x => x.WeighedOn).HasColumnName("weighed_on");
            e.Property(x => x.WeightKg).HasColumnName("weight_kg");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            e.Property(x => x.DeletedAt).HasColumnName("deleted_at");

            e.HasQueryFilter(x => x.DeletedAt == null);
        });

        // See db/migrations/045_supertracker_goals.sql.
        b.Entity<St2Goal>(e =>
        {
            e.ToTable("st2_goal");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.PresetKey).HasColumnName("preset_key");
            e.Property(x => x.CustomText).HasColumnName("custom_text");
            e.Property(x => x.Status).HasColumnName("status");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.CompletedAt).HasColumnName("completed_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");
        });

        b.Entity<St2GoalCheck>(e =>
        {
            e.ToTable("st2_goal_check");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.GoalId).HasColumnName("goal_id");
            e.Property(x => x.CheckedOn).HasColumnName("checked_on");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.RemovedAt).HasColumnName("removed_at");

            e.HasQueryFilter(x => x.RemovedAt == null);
        });

        // See db/migrations/046_supertracker_plans.sql.
        b.Entity<St2PlanEntry>(e =>
        {
            e.ToTable("st2_plan_entry");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.PlanDate).HasColumnName("plan_date");
            e.Property(x => x.Meal).HasColumnName("meal");
            e.Property(x => x.FoodId).HasColumnName("food_id");
            e.Property(x => x.CustomFoodId).HasColumnName("custom_food_id");
            e.Property(x => x.RecipeId).HasColumnName("recipe_id");
            e.Property(x => x.VegetableKey).HasColumnName("vegetable_key");
            e.Property(x => x.Portion).HasColumnName("portion");
            e.Property(x => x.Quantity).HasColumnName("quantity");
            e.Property(x => x.Grams).HasColumnName("grams");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.LoggedAt).HasColumnName("logged_at");
            e.Property(x => x.DeletedAt).HasColumnName("deleted_at");

            e.HasQueryFilter(x => x.DeletedAt == null);
        });

        b.Entity<St2PlanHidden>(e =>
        {
            e.ToTable("st2_plan_hidden");
            e.HasKey(x => new { x.UserId, x.PlanDate });
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.PlanDate).HasColumnName("plan_date");
            e.Property(x => x.HiddenAt).HasColumnName("hidden_at");
        });

        // See db/migrations/047_supertracker_journal.sql.
        b.Entity<St2JournalEntry>(e =>
        {
            e.ToTable("st2_journal_entry");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.EntryDate).HasColumnName("entry_date");
            e.Property(x => x.Note).HasColumnName("note");
            e.Property(x => x.Tags).HasColumnName("tags");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at");
            e.Property(x => x.ClearedAt).HasColumnName("cleared_at");

            e.HasQueryFilter(x => x.ClearedAt == null);
        });

        // VeggieBook tables, read only.
        b.Entity<VbRecipe>(e =>
        {
            e.ToTable("recipe");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            e.Property(x => x.VegetableCode).HasColumnName("vegetable_code");
            e.Property(x => x.Active).HasColumnName("active");
            e.Property(x => x.TitleEn).HasColumnName("title_en");
            e.Property(x => x.TitleEs).HasColumnName("title_es");
            e.Property(x => x.ServingsEn).HasColumnName("servings_en");
            e.Property(x => x.ServingsEs).HasColumnName("servings_es");
        });

        b.Entity<VbRecipePhoto>(e =>
        {
            e.ToTable("recipe_photo");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id");
            e.Property(x => x.RecipeId).HasColumnName("recipe_id");
            e.Property(x => x.Position).HasColumnName("position");
            e.Property(x => x.ImagePath).HasColumnName("image_path");
        });

        b.Entity<VbVegetable>(e =>
        {
            e.ToTable("vegetable");
            e.HasKey(x => x.Code);
            e.Property(x => x.Code).HasColumnName("code");
            e.Property(x => x.NameEn).HasColumnName("name_en");
            e.Property(x => x.NameEs).HasColumnName("name_es");
            e.Property(x => x.Active).HasColumnName("active");
            e.Property(x => x.SortOrder).HasColumnName("sort_order");
        });
    }
}