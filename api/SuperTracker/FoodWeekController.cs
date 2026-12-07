using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Auth;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// Week view of the SuperTracker2 food log (Sunday to Saturday) for the
// signed-in account. Read only. Not research tracked.
//
//   GET /api/supertracker/days/{yyyy-MM-dd}/week   each day's totals for the week holding that day

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class FoodWeekController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private Guid CurrentUserId =>
        AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    private static string Key<T>(T d) where T : IFormattable =>
        d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    [HttpGet("days/{date}/week")]
    public async Task<IActionResult> Week(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day))
            return BadRequest(new { error = "Use a date like 2026-12-06.", code = "invalidDate" });

        var start = day.AddDays(-(int)day.DayOfWeek);
        var end = start.AddDays(6);

        var entries = await db.FoodEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.EatenOn >= start && e.EatenOn <= end)
            .ToListAsync();
        var lookup = await EntryLookup.LoadAsync(db, entries, false);

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            weekStart = Key(start),
            days = Enumerable.Range(0, 7).Select(i =>
            {
                var d = start.AddDays(i);
                return new
                {
                    date = Key(d),
                    totals = DayTotals.Sum(entries.Where(e => e.EatenOn == d).Select(e => lookup.AmountOf(e)))
                };
            })
        });
    }
}