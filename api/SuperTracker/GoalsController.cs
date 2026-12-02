using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 My Top 5 Goals for the signed-in account. Not research
// tracked.
//
//   GET    /api/supertracker/goals?today=yyyy-MM-dd          presets, this week's active goals, completed goals
//   GET    /api/supertracker/goals/{id}/weeks?today=         the last 8 weeks for one goal
//   POST   /api/supertracker/goals                           { presetKey } or { customText }
//   PUT    /api/supertracker/goals/{id}/days/{yyyy-MM-dd}    { done }, goals checked by hand only
//   POST   /api/supertracker/goals/{id}/complete             moves the goal to completed
//   DELETE /api/supertracker/goals/{id}                      removes the goal (rows are kept)
//
// Up to 5 active goals. Weeks run Monday to Sunday.

public record AddGoalRequest(string? PresetKey, string? CustomText);

public record GoalDayRequest(bool? Done);

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class GoalsController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private Guid CurrentUserId =>
        Auth.AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("goals")]
    public async Task<IActionResult> List([FromQuery] string? today)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var profile = await db.Profiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == uid);
        if (profile is null) return SetupRequired();

        var day = Today(today);
        var weekStart = St2Dates.WeekStart(day);
        var weekEnd = weekStart.AddDays(6);

        var active = await db.Goals.AsNoTracking()
            .Where(g => g.UserId == uid && g.Status == "active")
            .OrderBy(g => g.CreatedAt)
            .ToListAsync();
        var completed = await db.Goals.AsNoTracking()
            .Where(g => g.UserId == uid && g.Status == "completed")
            .OrderByDescending(g => g.CompletedAt)
            .Take(GoalCatalog.CompletedLimit)
            .ToListAsync();

        var progress = await GoalProgress.LoadAsync(db, uid, profile, weekStart, weekEnd);
        var checks = await ChecksAsync(active.Select(g => g.Id).ToArray(), weekStart, weekEnd);

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            weekStart = St2Dates.Iso(weekStart),
            weekEnd = St2Dates.Iso(weekEnd),
            maxActive = GoalCatalog.MaxActive,
            presets = GoalCatalog.Presets.Select(p => new
            {
                key = p.Key,
                category = p.Category,
                auto = p.Auto,
                weekly = p.Weekly,
                target = progress.Target(p)
            }),
            active = active.Select(g => WeekView(g, weekStart, day, progress, checks)),
            completed = completed.Select(g => new
            {
                id = g.Id,
                presetKey = g.PresetKey,
                customText = g.CustomText,
                completedAt = g.CompletedAt
            })
        });
    }

    [HttpGet("goals/{id:long}/weeks")]
    public async Task<IActionResult> Weeks(long id, [FromQuery] string? today)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var goal = await db.Goals.AsNoTracking().FirstOrDefaultAsync(g => g.Id == id && g.UserId == uid && g.Status != "removed");
        if (goal is null) return NotFound();
        var profile = await db.Profiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == uid);
        if (profile is null) return SetupRequired();

        var day = Today(today);
        var lastWeek = St2Dates.WeekStart(day);
        var firstWeek = lastWeek.AddDays(-7 * (GoalCatalog.HistoryWeeks - 1));
        var to = lastWeek.AddDays(6);

        var progress = await GoalProgress.LoadAsync(db, uid, profile, firstWeek, to);
        var checks = await ChecksAsync([goal.Id], firstWeek, to);

        var weeks = Enumerable.Range(0, GoalCatalog.HistoryWeeks)
            .Select(i => lastWeek.AddDays(-7 * i))
            .Select(w => WeekView(goal, w, day, progress, checks))
            .ToList();

        Response.Headers.CacheControl = "no-store";
        return Ok(weeks);
    }

    [HttpPost("goals")]
    public async Task<IActionResult> Add([FromBody] AddGoalRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!await db.Profiles.AnyAsync(p => p.UserId == uid)) return SetupRequired();

        var custom = req.CustomText?.Trim();
        var hasPreset = !string.IsNullOrEmpty(req.PresetKey);
        var hasCustom = !string.IsNullOrEmpty(custom);
        if (hasPreset == hasCustom) return BadGoal();

        if (hasPreset && GoalCatalog.Find(req.PresetKey) is null) return BadGoal();
        if (hasCustom && custom!.Length > GoalCatalog.MaxCustomLength)
            return BadRequest(new { error = "Keep your goal to 80 characters or fewer.", code = "goalTooLong" });

        var activeCount = await db.Goals.CountAsync(g => g.UserId == uid && g.Status == "active");
        if (activeCount >= GoalCatalog.MaxActive)
            return Conflict(new { error = "You can have 5 goals at a time. Finish or remove one first.", code = "goalLimit" });

        if (hasPreset && await db.Goals.AnyAsync(g => g.UserId == uid && g.Status == "active" && g.PresetKey == req.PresetKey))
            return Conflict(new { error = "This goal is already on your list.", code = "goalExists" });

        var goal = new St2Goal
        {
            UserId = uid,
            PresetKey = hasPreset ? req.PresetKey : null,
            CustomText = hasCustom ? custom : null,
            Status = "active",
            CreatedAt = DateTime.UtcNow
        };
        db.Goals.Add(goal);
        await db.SaveChangesAsync();

        return Ok(new { id = goal.Id });
    }

    // Taps or untaps one day for a goal checked by hand.
    [HttpPut("goals/{id:long}/days/{date}")]
    public async Task<IActionResult> SetDay(long id, string date, [FromBody] GoalDayRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day))
            return BadRequest(new { error = "That date can't be used.", code = "invalidDate" });
        if (req.Done is not bool done) return BadGoal();

        var goal = await db.Goals.AsNoTracking().FirstOrDefaultAsync(g => g.Id == id && g.UserId == uid && g.Status == "active");
        if (goal is null) return NotFound();
        if (GoalCatalog.Find(goal.PresetKey) is { Auto: true })
            return BadRequest(new { error = "This goal is checked from your logs.", code = "autoGoal" });

        var existing = await db.GoalChecks.FirstOrDefaultAsync(c => c.GoalId == id && c.CheckedOn == day);
        var now = DateTime.UtcNow;
        if (done && existing is null)
            db.GoalChecks.Add(new St2GoalCheck { GoalId = id, CheckedOn = day, CreatedAt = now });
        else if (!done && existing is not null)
            existing.RemovedAt = now;

        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("goals/{id:long}/complete")]
    public async Task<IActionResult> Complete(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var goal = await db.Goals.FirstOrDefaultAsync(g => g.Id == id && g.UserId == uid && g.Status == "active");
        if (goal is null) return NotFound();

        goal.Status = "completed";
        goal.CompletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Removes an active or completed goal. The row and its days are kept.
    [HttpDelete("goals/{id:long}")]
    public async Task<IActionResult> Remove(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var goal = await db.Goals.FirstOrDefaultAsync(g => g.Id == id && g.UserId == uid && g.Status != "removed");
        if (goal is null) return NotFound();

        goal.Status = "removed";
        goal.RemovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<Dictionary<long, HashSet<DateOnly>>> ChecksAsync(long[] goalIds, DateOnly from, DateOnly to)
    {
        var rows = await db.GoalChecks.AsNoTracking()
            .Where(c => goalIds.Contains(c.GoalId) && c.CheckedOn >= from && c.CheckedOn <= to)
            .Select(c => new { c.GoalId, c.CheckedOn })
            .ToListAsync();
        return rows
            .GroupBy(r => r.GoalId)
            .ToDictionary(g => g.Key, g => g.Select(r => r.CheckedOn).ToHashSet());
    }

    // One goal for one week: the 7 days and, for weekly goals, the total.
    private static object WeekView(
        St2Goal g, DateOnly weekStart, DateOnly today, GoalProgress progress, Dictionary<long, HashSet<DateOnly>> checks)
    {
        var preset = GoalCatalog.Find(g.PresetKey);
        var tapped = checks.GetValueOrDefault(g.Id) ?? [];

        var days = Enumerable.Range(0, 7)
            .Select(i => weekStart.AddDays(i))
            .Select(d => new { date = St2Dates.Iso(d), met = DayMet(preset, d, today, progress, tapped) })
            .ToList();

        object? week = null;
        if (preset is { Weekly: true })
        {
            var (have, goal) = progress.WeekValue(preset, weekStart);
            week = new { have, goal, met = have >= goal };
        }

        return new
        {
            id = g.Id,
            presetKey = g.PresetKey,
            customText = g.CustomText,
            auto = preset?.Auto ?? false,
            weekly = preset?.Weekly ?? false,
            target = preset is null ? null : progress.Target(preset),
            weekStart = St2Dates.Iso(weekStart),
            days,
            daysMet = days.Count(d => d.met == true),
            week
        };
    }

    private static bool? DayMet(GoalPreset? preset, DateOnly day, DateOnly today, GoalProgress progress, HashSet<DateOnly> tapped)
    {
        if (day > today) return null;
        if (preset is { Weekly: true }) return null;
        if (preset is { Auto: true }) return progress.MetOn(preset, day, today);
        return tapped.Contains(day);
    }

    private static DateOnly Today(string? text) =>
        St2Dates.TryDay(text, out var day) ? day : DateOnly.FromDateTime(DateTime.UtcNow);

    private BadRequestObjectResult BadGoal() =>
        BadRequest(new { error = "Choose a goal.", code = "invalidGoal" });

    private ConflictObjectResult SetupRequired() =>
        Conflict(new { error = "Finish setup first.", code = "setupRequired" });
}