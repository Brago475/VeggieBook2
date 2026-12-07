using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Auth;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// The week's activity by type for the signed-in account, Sunday to
// Saturday. Not research tracked.
//
//   GET /api/supertracker/days/{yyyy-MM-dd}/activity-types
//
// Per type: done minutes and times, and whether one is in progress or
// planned. Most minutes first.

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class ActivityWeekController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private Guid CurrentUserId =>
        AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("days/{date}/activity-types")]
    public async Task<IActionResult> Week(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day))
            return BadRequest(new { error = "That date can't be used.", code = "invalidDate" });

        var start = day.AddDays(-(int)day.DayOfWeek);
        var end = start.AddDays(6);

        var rows = await (
                from e in db.ActivityEntries
                where e.UserId == uid && e.DoneOn >= start && e.DoneOn <= end && e.DeletedAt == null
                join a in db.Activities on e.ActivityId equals a.Id
                select new { e.Status, e.Minutes, a.Name })
            .AsNoTracking()
            .ToListAsync();

        var types = rows
            .GroupBy(r => ActivityKinds.GroupOf(r.Name).Key)
            .Select(g =>
            {
                var done = g.Where(r => r.Status == ActivityStatus.Done).ToList();
                return new
                {
                    group = g.Key,
                    icon = ActivityKinds.IconOf(g.First().Name),
                    times = done.Count,
                    minutes = done.Sum(r => (int)r.Minutes),
                    active = g.Any(r => r.Status == ActivityStatus.Active),
                    planned = g.Any(r => r.Status == ActivityStatus.Planned)
                };
            })
            .OrderByDescending(t => t.minutes)
            .ThenBy(t => t.group, StringComparer.Ordinal)
            .ToList();

        Response.Headers.CacheControl = "no-store";
        return Ok(new { weekStart = St2Dates.Iso(start), weekEnd = St2Dates.Iso(end), types });
    }
}