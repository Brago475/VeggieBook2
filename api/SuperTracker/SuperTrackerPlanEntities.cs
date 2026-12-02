namespace VeggieBook.Api.SuperTracker;

// Food Planner tables. See db/migrations/046_supertracker_plans.sql.

// One planned food. Same fields as St2FoodEntry, for a plan day. LoggedAt
// is set once the entry has been copied into the food log.
public sealed class St2PlanEntry
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly PlanDate { get; set; }
    public string? Meal { get; set; }
    public int? FoodId { get; set; }
    public long? CustomFoodId { get; set; }
    public int? RecipeId { get; set; }
    public string? VegetableKey { get; set; }
    public string Portion { get; set; } = "";
    public decimal Quantity { get; set; }
    public decimal Grams { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LoggedAt { get; set; }
    public DateTime? DeletedAt { get; set; }
}

// A day whose plan banner was hidden.
public sealed class St2PlanHidden
{
    public Guid UserId { get; set; }
    public DateOnly PlanDate { get; set; }
    public DateTime HiddenAt { get; set; }
}