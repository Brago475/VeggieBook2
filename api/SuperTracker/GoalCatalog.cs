namespace VeggieBook.Api.SuperTracker;

// Preset goals for My Top 5 Goals. The wording lives in the app
// (web/src/supertracker/strings/goals.ts) and uses each account's plan
// numbers. Auto goals are checked from the food and activity logs; manual
// presets and custom goals are checked by the days the account taps.

public enum GoalCheck
{
    Manual,
    Vegetables,
    Fruits,
    Dairy,
    WholeGrains,
    Protein,
    Fiber,
    Sodium,
    SaturatedFat,
    Calories,
    ActivityMinutes,
    MuscleDays
}

public sealed record GoalPreset(string Key, string Category, GoalCheck Check)
{
    public bool Auto => Check != GoalCheck.Manual;
    public bool Weekly => Check is GoalCheck.ActivityMinutes or GoalCheck.MuscleDays;
}

public static class GoalCatalog
{
    public const int MaxActive = 5;
    public const int MaxCustomLength = 80;
    public const int CompletedLimit = 20;
    public const int HistoryWeeks = 8;

    // Fiber target: 14 g per 1,000 calories in the plan (Dietary Guidelines).
    public const decimal FiberGramsPer1000Kcal = 14m;

    // Calories count as met within 10% of the plan, above or below.
    public const decimal CalorieTolerance = 0.10m;

    public static readonly GoalPreset[] Presets =
    [
        new("vegetables", "food", GoalCheck.Vegetables),
        new("fruits", "food", GoalCheck.Fruits),
        new("dairy", "food", GoalCheck.Dairy),
        new("whole-grains", "food", GoalCheck.WholeGrains),
        new("protein", "food", GoalCheck.Protein),
        new("fiber", "food", GoalCheck.Fiber),
        new("sodium", "limits", GoalCheck.Sodium),
        new("saturated-fat", "limits", GoalCheck.SaturatedFat),
        new("calories", "limits", GoalCheck.Calories),
        new("water", "habits", GoalCheck.Manual),
        new("active-minutes", "activity", GoalCheck.ActivityMinutes),
        new("muscle-days", "activity", GoalCheck.MuscleDays),
    ];

    public static GoalPreset? Find(string? key) => Presets.FirstOrDefault(p => p.Key == key);
}