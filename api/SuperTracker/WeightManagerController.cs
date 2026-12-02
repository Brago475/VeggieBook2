using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 My Weight Manager for the signed-in account: weekly
// weigh-ins next to each week's average calories and activity minutes, as
// in the original SuperTracker. Goal weights come from the NIH Body Weight
// Planner, linked in the app.
//
//   GET /api/supertracker/weight-manager?today=yyyy-MM-dd&weeks=12   4 to 26 weeks, oldest first
//
// Average calories count only days with food logged. Weeks run Monday to
// Sunday; activity minutes follow ActivityController (vigorous counts twice).

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class WeightManagerController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    public const int MinWeeks = 4;
    public const int MaxWeeks = 26;
    public const int DefaultWeeks = 12;

    private Guid CurrentUserId =>
        Auth.AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("weight-manager")]
    public async Task<IActionResult> Get([FromQuery] string? today, [FromQuery] int? weeks)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var profile = await db.Profiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == uid);
        if (profile is null)
            return Conflict(new { error = "Finish setup first.", code = "setupRequired" });

        var count = Math.Clamp(weeks ?? DefaultWeeks, MinWeeks, MaxWeeks);
        var day = St2Dates.TryDay(today, out var d) ? d : DateOnly.FromDateTime(DateTime.UtcNow);
        var lastWeek = St2Dates.WeekStart(day);
        var firstWeek = lastWeek.AddDays(-7 * (count - 1));
        var rangeEnd = lastWeek.AddDays(6);

        var entries = await db.FoodEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.EatenOn >= firstWeek && e.EatenOn <= rangeEnd)
            .ToListAsync();
        var lookup = await EntryLookup.LoadAsync(db, entries, false);
        var kcalByDay = entries
            .GroupBy(e => e.EatenOn)
            .ToDictionary(g => g.Key, g => g.Sum(e => lookup.AmountOf(e).Kcal));

        var activity = await (
                from e in db.ActivityEntries
                where e.UserId == uid && e.DoneOn >= firstWeek && e.DoneOn <= rangeEnd
                join a in db.Activities on e.ActivityId equals a.Id
                select new { e.DoneOn, e.Minutes, a.Intensity })
            .AsNoTracking()
            .ToListAsync();

        var weighIns = await db.WeighIns.AsNoTracking()
            .Where(w => w.UserId == uid && w.WeekStart >= firstWeek && w.WeekStart <= lastWeek)
            .ToListAsync();
        var weightByWeek = weighIns.ToDictionary(w => w.WeekStart, w => w.WeightKg);

        var rows = Enumerable.Range(0, count)
            .Select(i => firstWeek.AddDays(7 * i))
            .Select(w =>
            {
                var weekEnd = w.AddDays(6);
                var dayKcal = kcalByDay.Where(k => k.Key >= w && k.Key <= weekEnd).Select(k => k.Value).ToList();
                var minutes = activity
                    .Where(r => r.DoneOn >= w && r.DoneOn <= weekEnd)
                    .Sum(r => r.Intensity == "vigorous" ? 2 * r.Minutes : r.Intensity == "moderate" ? r.Minutes : 0);
                return new
                {
                    weekStart = St2Dates.Iso(w),
                    weightKg = weightByWeek.TryGetValue(w, out var kg) ? kg : (decimal?)null,
                    avgKcal = dayKcal.Count == 0 ? (decimal?)null : Math.Round(dayKcal.Sum() / dayKcal.Count, 0),
                    loggedDays = dayKcal.Count,
                    countedMinutes = minutes
                };
            })
            .ToList();

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            weeks = rows,
            calorieGoal = CaloriePlan.Build(profile).Calories,
            activityGoal = ActivityController.WeeklyGoal
        });
    }
}