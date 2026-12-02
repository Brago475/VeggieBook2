using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 My Reports for the signed-in account. Not research tracked.
//
//   GET /api/supertracker/reports?from=yyyy-MM-dd&to=yyyy-MM-dd   up to 90 days
//
// See ReportBuilder for what the report holds.

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class ReportsController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private Guid CurrentUserId =>
        Auth.AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("reports")]
    public async Task<IActionResult> Get([FromQuery(Name = "from")] string? startText, [FromQuery(Name = "to")] string? endText)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        if (!St2Dates.TryDay(startText, out var start) || !St2Dates.TryDay(endText, out var end)
            || start > end || end.DayNumber - start.DayNumber + 1 > ReportBuilder.MaxDays)
            return BadRequest(new { error = "Choose a range of up to 90 days.", code = "invalidRange" });

        var profile = await db.Profiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == uid);
        if (profile is null)
            return Conflict(new { error = "Finish setup first.", code = "setupRequired" });

        Response.Headers.CacheControl = "no-store";
        return Ok(await ReportBuilder.BuildAsync(db, uid, profile, start, end));
    }
}