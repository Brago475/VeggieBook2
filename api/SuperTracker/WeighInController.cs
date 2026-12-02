using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 weekly weigh-in for the signed-in account. Not research
// tracked.
//
//   GET    /api/supertracker/weigh-ins?today=yyyy-MM-dd   this week and the history
//   POST   /api/supertracker/weigh-ins                    { date, weightKg }
//   PUT    /api/supertracker/weigh-ins/{id}               { weightKg }
//   DELETE /api/supertracker/weigh-ins/{id}               hides the weigh-in (deleted_at)
//
// One weigh-in per week (Monday to Sunday); a second one in the same week
// replaces the first. When the newest weigh-in changes, the profile weight
// follows it, so the plan uses the current weight. Changes to older weeks
// leave the profile as it is.

public record WeighInRequest(string? Date, decimal? WeightKg);

public record EditWeighInRequest(decimal? WeightKg);

public sealed record WeighInView(long Id, string WeekStart, string WeighedOn, decimal WeightKg, decimal? ChangeKg);

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class WeighInController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private const int HistoryLimit = 52;

    private Guid CurrentUserId =>
        Auth.AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("weigh-ins")]
    public async Task<IActionResult> List([FromQuery] string? today)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var day = St2Dates.TryDay(today, out var d) ? d : DateOnly.FromDateTime(DateTime.UtcNow);
        var weekStart = St2Dates.WeekStart(day);

        var rows = await db.WeighIns.AsNoTracking()
            .Where(w => w.UserId == uid)
            .OrderByDescending(w => w.WeekStart)
            .Take(HistoryLimit + 1)
            .ToListAsync();

        var entries = rows
            .Take(HistoryLimit)
            .Select((w, i) => View(w, i + 1 < rows.Count ? rows[i + 1] : null))
            .ToList();

        var thisWeek = St2Dates.Iso(weekStart);

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            weekStart = thisWeek,
            weekEnd = St2Dates.Iso(weekStart.AddDays(6)),
            thisWeek = entries.FirstOrDefault(e => e.WeekStart == thisWeek),
            entries
        });
    }

    [HttpPost("weigh-ins")]
    public async Task<IActionResult> Add([FromBody] WeighInRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(req.Date, out var day)) return BadDate();
        if (!TryWeight(req.WeightKg, out var kg)) return BadWeight();

        if (!await db.Profiles.AnyAsync(p => p.UserId == uid))
            return Conflict(new { error = "Finish setup first.", code = "setupRequired" });

        var weekStart = St2Dates.WeekStart(day);
        var now = DateTime.UtcNow;
        var entry = await db.WeighIns.FirstOrDefaultAsync(w => w.UserId == uid && w.WeekStart == weekStart);
        if (entry is null)
        {
            entry = new St2WeighIn { UserId = uid, WeekStart = weekStart, CreatedAt = now };
            db.WeighIns.Add(entry);
        }

        entry.WeighedOn = day;
        entry.WeightKg = kg;
        entry.UpdatedAt = now;
        await db.SaveChangesAsync();

        await FollowIfNewestAsync(uid, entry);
        return Ok(new { id = entry.Id });
    }

    [HttpPut("weigh-ins/{id:long}")]
    public async Task<IActionResult> Edit(long id, [FromBody] EditWeighInRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryWeight(req.WeightKg, out var kg)) return BadWeight();

        var entry = await db.WeighIns.FirstOrDefaultAsync(w => w.Id == id && w.UserId == uid);
        if (entry is null) return NotFound();

        entry.WeightKg = kg;
        entry.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        await FollowIfNewestAsync(uid, entry);
        return Ok(new { id = entry.Id });
    }

    // Hides one of the account's own weigh-ins. The row is kept. When the
    // newest one is hidden, the profile goes back to the one before it.
    [HttpDelete("weigh-ins/{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var entry = await db.WeighIns.FirstOrDefaultAsync(w => w.Id == id && w.UserId == uid);
        if (entry is null) return NotFound();

        var wasNewest = !await db.WeighIns.AnyAsync(w => w.UserId == uid && w.WeekStart > entry.WeekStart);

        entry.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        if (wasNewest && await NewestAsync(uid) is St2WeighIn previous)
            await SetProfileWeightAsync(uid, previous.WeightKg);

        return NoContent();
    }

    private Task<St2WeighIn?> NewestAsync(Guid uid) =>
        db.WeighIns.Where(w => w.UserId == uid).OrderByDescending(w => w.WeekStart).FirstOrDefaultAsync();

    private async Task FollowIfNewestAsync(Guid uid, St2WeighIn entry)
    {
        var newest = await NewestAsync(uid);
        if (newest is not null && newest.Id == entry.Id)
            await SetProfileWeightAsync(uid, entry.WeightKg);
    }

    private async Task SetProfileWeightAsync(Guid uid, decimal kg)
    {
        var profile = await db.Profiles.FirstOrDefaultAsync(p => p.UserId == uid);
        if (profile is null || profile.WeightKg == kg) return;

        profile.WeightKg = kg;
        profile.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }

    private static WeighInView View(St2WeighIn w, St2WeighIn? before) => new(
        w.Id,
        St2Dates.Iso(w.WeekStart),
        St2Dates.Iso(w.WeighedOn),
        w.WeightKg,
        before is null ? null : w.WeightKg - before.WeightKg);

    private static bool TryWeight(decimal? value, out decimal kg)
    {
        kg = value is decimal v ? Math.Round(v, 1) : 0m;
        return value is not null && kg >= SuperTrackerRules.MinWeightKg && kg <= SuperTrackerRules.MaxWeightKg;
    }

    private BadRequestObjectResult BadDate() =>
        BadRequest(new { error = "That date can't be used.", code = "invalidDate" });

    private BadRequestObjectResult BadWeight() =>
        BadRequest(new { error = "Enter a weight that can be used.", code = "invalidWeight" });
}