using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// Checks auto goals against the food and activity logs for a range of days,
// loaded once. Callers pass whole weeks (Monday to Sunday). Days after today
// are not judged.

public sealed class GoalProgress
{
    public sealed record WeekActivity(int CountedMinutes, int MuscleDays);

    private readonly PlanResult _plan;
    private readonly Dictionary<DateOnly, FoodAmount> _days;
    private readonly Dictionary<DateOnly, WeekActivity> _weeks;

    private GoalProgress(PlanResult plan, Dictionary<DateOnly, FoodAmount> days, Dictionary<DateOnly, WeekActivity> weeks)
    {
        _plan = plan;
        _days = days;
        _weeks = weeks;
    }

    public static async Task<GoalProgress> LoadAsync(
        SuperTrackerContext db, Guid uid, St2Profile profile, DateOnly start, DateOnly end)
    {
        var entries = await db.FoodEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.EatenOn >= start && e.EatenOn <= end)
            .ToListAsync();
        var lookup = await EntryLookup.LoadAsync(db, entries, false);
        var days = entries
            .GroupBy(e => e.EatenOn)
            .ToDictionary(g => g.Key, g => DayTotals.Sum(g.Select(lookup.AmountOf)));

        var activity = await (
                from e in db.ActivityEntries
                where e.UserId == uid && e.DoneOn >= start && e.DoneOn <= end
                join a in db.Activities on e.ActivityId equals a.Id
                select new { e.DoneOn, e.Minutes, a.Intensity, a.Muscle })
            .AsNoTracking()
            .ToListAsync();
        var weeks = activity
            .GroupBy(r => St2Dates.WeekStart(r.DoneOn))
            .ToDictionary(g => g.Key, g => new WeekActivity(
                g.Sum(r => r.Intensity == "vigorous" ? 2 * r.Minutes : r.Intensity == "moderate" ? r.Minutes : 0),
                g.Where(r => r.Muscle).Select(r => r.DoneOn).Distinct().Count()));

        return new GoalProgress(CaloriePlan.Build(profile), days, weeks);
    }

    // The number a daily auto goal aims for, or null for manual and weekly goals.
    public decimal? Target(GoalPreset preset)
    {
        var s = _plan.Servings;
        return preset.Check switch
        {
            GoalCheck.Vegetables => s.Vegetables.Min,
            GoalCheck.Fruits => s.Fruits.Min,
            GoalCheck.Dairy => s.Dairy.Min,
            GoalCheck.WholeGrains => s.WholeGrains.Min,
            GoalCheck.Protein => _plan.ProteinGramsMin,
            GoalCheck.Fiber => FiberGoal,
            GoalCheck.Sodium => CaloriePlan.SodiumMgMax,
            GoalCheck.SaturatedFat => _plan.SaturatedFatGramsMax,
            GoalCheck.Calories => _plan.Calories,
            _ => null
        };
    }

    // A daily auto goal on one day: true, false, or null after today.
    // Limit goals count only on days with food logged.
    public bool? MetOn(GoalPreset preset, DateOnly day, DateOnly today)
    {
        if (day > today) return null;
        var logged = _days.ContainsKey(day);
        var t = _days.GetValueOrDefault(day) ?? FoodAmount.Zero;
        var s = _plan.Servings;

        return preset.Check switch
        {
            GoalCheck.Vegetables => t.Vegetables >= s.Vegetables.Min,
            GoalCheck.Fruits => t.Fruits >= s.Fruits.Min,
            GoalCheck.Dairy => t.Dairy >= s.Dairy.Min,
            GoalCheck.WholeGrains => t.WholeGrains >= s.WholeGrains.Min,
            GoalCheck.Protein => t.ProteinG >= _plan.ProteinGramsMin,
            GoalCheck.Fiber => t.FiberG >= FiberGoal,
            GoalCheck.Sodium => logged && t.SodiumMg <= CaloriePlan.SodiumMgMax,
            GoalCheck.SaturatedFat => logged && t.SatFatG <= _plan.SaturatedFatGramsMax,
            GoalCheck.Calories => logged && Math.Abs(t.Kcal - _plan.Calories) <= _plan.Calories * GoalCatalog.CalorieTolerance,
            _ => false
        };
    }

    // A weekly activity goal: minutes or muscle days against the goal.
    public (int Have, int Goal) WeekValue(GoalPreset preset, DateOnly weekStart)
    {
        var w = _weeks.GetValueOrDefault(weekStart) ?? new WeekActivity(0, 0);
        return preset.Check == GoalCheck.MuscleDays
            ? (w.MuscleDays, ActivityController.MuscleGoal)
            : (w.CountedMinutes, ActivityController.WeeklyGoal);
    }

    private decimal FiberGoal => Math.Round(_plan.Calories * GoalCatalog.FiberGramsPer1000Kcal / 1000m, 0);
}