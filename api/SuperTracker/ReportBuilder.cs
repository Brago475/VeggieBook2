using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// My Reports for a range of days. Averages count only days with food logged.
// Activity covers every week (Monday to Sunday) that touches the range.
// Targets come from the account's plan.

public static class ReportBuilder
{
    public const int MaxDays = 90;

    private static readonly string[] MealKeys = ["breakfast", "lunch", "dinner", "snack"];
    private const string QuickKey = "quick";

    public static async Task<object> BuildAsync(
        SuperTrackerContext db, Guid uid, St2Profile profile, DateOnly start, DateOnly end)
    {
        var plan = CaloriePlan.Build(profile);
        var totalDays = end.DayNumber - start.DayNumber + 1;

        // Food
        var entries = await db.FoodEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.EatenOn >= start && e.EatenOn <= end)
            .ToListAsync();
        var lookup = await EntryLookup.LoadAsync(db, entries, false);
        var amounts = entries.Select(e => (entry: e, amount: lookup.AmountOf(e))).ToList();

        var byDay = amounts
            .GroupBy(r => r.entry.EatenOn)
            .ToDictionary(g => g.Key, g => DayTotals.Sum(g.Select(r => r.amount)));
        var logged = byDay.Count;

        var days = Enumerable.Range(0, totalDays)
            .Select(i => start.AddDays(i))
            .Select(d => new
            {
                date = St2Dates.Iso(d),
                kcal = byDay.TryGetValue(d, out var t) ? t.Kcal : (decimal?)null
            })
            .ToList();

        var average = logged == 0 ? null : Divide(DayTotals.Sum(byDay.Values), logged).Rounded();

        // Meals
        var mealKcal = amounts
            .GroupBy(r => r.entry.Meal ?? QuickKey)
            .ToDictionary(g => g.Key, g => g.Sum(r => r.amount.Kcal));
        var allKcal = mealKcal.Values.Sum();
        var mealKeys = mealKcal.ContainsKey(QuickKey) ? MealKeys.Append(QuickKey) : (IEnumerable<string>)MealKeys;
        var meals = mealKeys
            .Select(k =>
            {
                var kcal = mealKcal.GetValueOrDefault(k);
                return new
                {
                    meal = k,
                    kcal = logged == 0 ? 0m : Math.Round(kcal / logged, 0),
                    share = allKcal == 0 ? 0m : Math.Round(kcal / allKcal * 100m, 0)
                };
            })
            .ToList();

        // Activity
        var firstWeek = St2Dates.WeekStart(start);
        var lastWeek = St2Dates.WeekStart(end);
        var weeksEnd = lastWeek.AddDays(6);
        var activity = await (
                from e in db.ActivityEntries
                where e.UserId == uid && e.DoneOn >= firstWeek && e.DoneOn <= weeksEnd
                join a in db.Activities on e.ActivityId equals a.Id
                select new { e.DoneOn, e.Minutes, a.Intensity, a.Muscle })
            .AsNoTracking()
            .ToListAsync();

        var weekCount = (lastWeek.DayNumber - firstWeek.DayNumber) / 7 + 1;
        var weeks = Enumerable.Range(0, weekCount)
            .Select(i => firstWeek.AddDays(7 * i))
            .Select(w =>
            {
                var rows = activity.Where(r => St2Dates.WeekStart(r.DoneOn) == w).ToList();
                return new
                {
                    weekStart = St2Dates.Iso(w),
                    countedMinutes = rows.Sum(r => r.Intensity == "vigorous" ? 2 * r.Minutes : r.Intensity == "moderate" ? r.Minutes : 0),
                    goal = ActivityController.WeeklyGoal,
                    muscleDays = rows.Where(r => r.Muscle).Select(r => r.DoneOn).Distinct().Count()
                };
            })
            .ToList();
        var muscleDays = activity
            .Where(r => r.Muscle && r.DoneOn >= start && r.DoneOn <= end)
            .Select(r => r.DoneOn)
            .Distinct()
            .Count();

        // Weight
        var weighIns = await db.WeighIns.AsNoTracking()
            .Where(w => w.UserId == uid && w.WeighedOn >= start && w.WeighedOn <= end)
            .OrderBy(w => w.WeekStart)
            .Select(w => new { w.WeighedOn, w.WeightKg })
            .ToListAsync();

        var s = plan.Servings;
        return new
        {
            from = St2Dates.Iso(start),
            to = St2Dates.Iso(end),
            totalDays,
            loggedDays = logged,
            days,
            average,
            targets = new
            {
                calories = plan.Calories,
                vegetables = s.Vegetables.Min,
                fruits = s.Fruits.Min,
                dairy = s.Dairy.Min,
                wholeGrains = s.WholeGrains.Min,
                healthyFats = s.HealthyFats.Min,
                proteinG = plan.ProteinGramsMin,
                fiberG = Math.Round(plan.Calories * GoalCatalog.FiberGramsPer1000Kcal / 1000m, 0),
                sodiumMg = CaloriePlan.SodiumMgMax,
                saturatedFatG = plan.SaturatedFatGramsMax
            },
            meals,
            weeks,
            muscleDays,
            weights = weighIns.Select(w => new { date = St2Dates.Iso(w.WeighedOn), weightKg = w.WeightKg })
        };
    }

    private static FoodAmount Divide(FoodAmount t, decimal n) =>
        new(
            t.Kcal / n, t.Vegetables / n, t.Fruits / n, t.Dairy / n, t.WholeGrains / n, t.HealthyFats / n,
            t.ProteinG / n, t.SodiumMg / n, t.SatFatG / n, t.AddedSugarG / n, t.FiberG / n,
            t.PotassiumMg / n, t.VitaminCMg / n, t.FatG / n, t.CarbsG / n, t.SugarsG / n);
}