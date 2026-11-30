using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 physical activity for the signed-in account. Not research
// tracked.
//
//   GET    /api/supertracker/activities?q=&category=          search the activity list
//   GET    /api/supertracker/activities/recent                 activities this account logged lately
//   GET    /api/supertracker/days/{yyyy-MM-dd}/activities      the day's activities and its week
//   POST   /api/supertracker/days/{yyyy-MM-dd}/activities      { activityId, minutes }
//   PUT    /api/supertracker/activity-entries/{id}             { minutes }
//   DELETE /api/supertracker/activity-entries/{id}             hides the entry (deleted_at)
//
// Weeks run Monday to Sunday. Toward the weekly goal, moderate minutes count
// once and vigorous minutes twice; light minutes are logged but not counted.
// Muscle days are days with at least one muscle strengthening activity.

public record AddActivityRequest(int? ActivityId, int? Minutes);

public record EditActivityRequest(int? Minutes);

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class ActivityController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    public const int MinMinutes = 1;
    public const int MaxMinutes = 1440;
    public const int WeeklyGoal = 150;
    public const int MuscleGoal = 2;
    private const int SearchLimit = 50;
    private const int RecentLimit = 10;

    public static readonly string[] Categories = ["walking", "conditioning", "sports", "home", "occupation", "other"];

    private Guid CurrentUserId =>
        Auth.AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("activities")]
    public async Task<IActionResult> Search([FromQuery] string? q, [FromQuery] string? category)
    {
        if (await SuperTrackerAccess.IsGuestAsync(accounts, CurrentUserId)) return SuperTrackerAccess.AccountRequired();

        var query = db.Activities.AsNoTracking().Where(a => a.Active);
        if (category is not null)
        {
            if (!Categories.Contains(category))
                return BadRequest(new { error = "Choose a category.", code = "invalidCategory" });
            query = query.Where(a => a.Category == category);
        }

        var words = (q ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        foreach (var word in words.Take(6))
        {
            var pattern = $"%{EscapeLike(word)}%";
            query = query.Where(a => EF.Functions.ILike(a.Name, pattern, "\\"));
        }

        if (words.Length == 0 && category is null)
            return Ok(Array.Empty<object>());

        var first = words.Length > 0 ? $"{EscapeLike(words[0])}%" : null;
        var rows = await query
            .OrderBy(a => first != null && EF.Functions.ILike(a.Name, first, "\\") ? 0 : 1)
            .ThenBy(a => a.Position)
            .Take(words.Length > 0 ? SearchLimit : 300)
            .ToListAsync();

        Response.Headers.CacheControl = "no-store";
        return Ok(rows.Select(Shape));
    }

    [HttpGet("activities/recent")]
    public async Task<IActionResult> Recent()
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var ids = await db.ActivityEntries.AsNoTracking()
            .Where(e => e.UserId == uid)
            .GroupBy(e => e.ActivityId)
            .Select(g => new { id = g.Key, last = g.Max(e => e.CreatedAt) })
            .OrderByDescending(x => x.last)
            .Take(RecentLimit)
            .Select(x => x.id)
            .ToListAsync();

        var byId = await db.Activities.AsNoTracking()
            .Where(a => ids.Contains(a.Id) && a.Active)
            .ToDictionaryAsync(a => a.Id);

        Response.Headers.CacheControl = "no-store";
        return Ok(ids.Where(byId.ContainsKey).Select(id => Shape(byId[id])));
    }

    [HttpGet("days/{date}/activities")]
    public async Task<IActionResult> Day(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day)) return BadDate();

        var start = WeekStart(day);
        var end = start.AddDays(6);

        var rows = await (
                from e in db.ActivityEntries
                where e.UserId == uid && e.DoneOn >= start && e.DoneOn <= end
                join a in db.Activities on e.ActivityId equals a.Id
                orderby e.CreatedAt
                select new { e, a })
            .AsNoTracking()
            .ToListAsync();

        var moderate = rows.Where(r => r.a.Intensity == "moderate").Sum(r => (int)r.e.Minutes);
        var vigorous = rows.Where(r => r.a.Intensity == "vigorous").Sum(r => (int)r.e.Minutes);
        var light = rows.Where(r => r.a.Intensity == "light").Sum(r => (int)r.e.Minutes);
        var muscleDays = rows.Where(r => r.a.Muscle).Select(r => r.e.DoneOn).Distinct().Count();

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            date = Iso(day),
            entries = rows.Where(r => r.e.DoneOn == day).Select(r => new
            {
                id = r.e.Id,
                activityId = r.a.Id,
                name = r.a.Name,
                category = r.a.Category,
                intensity = r.a.Intensity,
                muscle = r.a.Muscle,
                minutes = r.e.Minutes
            }),
            week = new
            {
                start = Iso(start),
                end = Iso(end),
                moderateMinutes = moderate,
                vigorousMinutes = vigorous,
                lightMinutes = light,
                countedMinutes = moderate + 2 * vigorous,
                goal = WeeklyGoal,
                muscleDays,
                muscleGoal = MuscleGoal
            }
        });
    }

    [HttpPost("days/{date}/activities")]
    public async Task<IActionResult> Add(string date, [FromBody] AddActivityRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day)) return BadDate();
        if (req.Minutes is not int minutes || minutes < MinMinutes || minutes > MaxMinutes) return BadMinutes();

        var known = await db.Activities.AsNoTracking().AnyAsync(a => a.Id == req.ActivityId && a.Active);
        if (!known || req.ActivityId is not int activityId)
            return BadRequest(new { error = "Choose an activity.", code = "invalidActivity" });

        var entry = new St2ActivityEntry
        {
            UserId = uid,
            DoneOn = day,
            ActivityId = activityId,
            Minutes = (short)minutes,
            CreatedAt = DateTime.UtcNow
        };
        db.ActivityEntries.Add(entry);
        await db.SaveChangesAsync();

        return Ok(new { id = entry.Id });
    }

    [HttpPut("activity-entries/{id:long}")]
    public async Task<IActionResult> Edit(long id, [FromBody] EditActivityRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (req.Minutes is not int minutes || minutes < MinMinutes || minutes > MaxMinutes) return BadMinutes();

        var entry = await db.ActivityEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();

        entry.Minutes = (short)minutes;
        await db.SaveChangesAsync();
        return Ok(new { id = entry.Id });
    }

    // Hides one of the account's own entries. The row is kept.
    [HttpDelete("activity-entries/{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var entry = await db.ActivityEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();

        entry.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static object Shape(St2Activity a) => new
    {
        id = a.Id,
        name = a.Name,
        category = a.Category,
        intensity = a.Intensity,
        mets = a.Mets,
        muscle = a.Muscle
    };

    private static DateOnly WeekStart(DateOnly day) =>
        day.AddDays(-(((int)day.DayOfWeek + 6) % 7));

    private static string Iso(DateOnly day) =>
        day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string EscapeLike(string text) =>
        text.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");

    private BadRequestObjectResult BadDate() =>
        BadRequest(new { error = "That date can't be used.", code = "invalidDate" });

    private BadRequestObjectResult BadMinutes() =>
        BadRequest(new { error = "Enter minutes from 1 to 1440.", code = "invalidMinutes" });
}