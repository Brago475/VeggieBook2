using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Auth;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 My Journal for the signed-in account. Private and not
// research tracked.
//
//   GET    /api/supertracker/journal/{yyyy-MM-dd}          one day's note (entry is null when none)
//   GET    /api/supertracker/journal?from=&to=             notes in a range of up to 90 days, newest first
//   PUT    /api/supertracker/journal/{yyyy-MM-dd}          { note, tags, mood? }; empty note, no tags and no mood clears it
//   DELETE /api/supertracker/journal/{yyyy-MM-dd}          clears the note (cleared_at; the row is kept)
//
// Mood: left out keeps the current value; "" clears it.

public record JournalRequest(string? Note, string[]? Tags, string? Mood);

[ApiController]
[Route("api/supertracker/journal")]
[Authorize]
public class JournalController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    public const int MaxNote = 1000;
    public const int MaxRangeDays = 90;

    public static readonly string[] Tags =
        ["hungry", "full", "tired", "stressed", "energized", "ate-out", "celebration"];

    public static readonly string[] Moods = ["rough", "low", "okay", "good", "great"];

    private Guid CurrentUserId =>
        AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("{date}")]
    public async Task<IActionResult> Day(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day)) return BadDate();

        var entry = await db.JournalEntries.AsNoTracking()
            .FirstOrDefaultAsync(j => j.UserId == uid && j.EntryDate == day);

        Response.Headers.CacheControl = "no-store";
        return Ok(new { date = St2Dates.Iso(day), entry = entry is null ? null : View(entry) });
    }

    [HttpGet]
    public async Task<IActionResult> Range([FromQuery(Name = "from")] string? startText, [FromQuery(Name = "to")] string? endText)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(startText, out var start) || !St2Dates.TryDay(endText, out var end)
            || start > end || end.DayNumber - start.DayNumber + 1 > MaxRangeDays)
            return BadRequest(new { error = "Choose a range of up to 90 days.", code = "invalidRange" });

        var entries = await db.JournalEntries.AsNoTracking()
            .Where(j => j.UserId == uid && j.EntryDate >= start && j.EntryDate <= end)
            .OrderByDescending(j => j.EntryDate)
            .ToListAsync();

        Response.Headers.CacheControl = "no-store";
        return Ok(entries.Select(View));
    }

    [HttpPut("{date}")]
    public async Task<IActionResult> Save(string date, [FromBody] JournalRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day)) return BadDate();

        var note = (req.Note ?? "").Trim();
        if (note.Length > MaxNote)
            return BadRequest(new { error = "Keep your note to 1,000 characters or fewer.", code = "noteTooLong" });

        var tags = (req.Tags ?? []).Distinct().ToArray();
        if (tags.Any(t => !Tags.Contains(t)))
            return BadRequest(new { error = "Choose tags from the list.", code = "invalidTags" });

        if (req.Mood is { Length: > 0 } m && !Moods.Contains(m))
            return BadRequest(new { error = "Choose how the day went.", code = "invalidMood" });

        var entry = await db.JournalEntries.FirstOrDefaultAsync(j => j.UserId == uid && j.EntryDate == day);
        var now = DateTime.UtcNow;

        var mood = req.Mood is null ? entry?.Mood : req.Mood.Length == 0 ? null : req.Mood;

        if (note.Length == 0 && tags.Length == 0 && mood is null)
        {
            if (entry is not null)
            {
                entry.ClearedAt = now;
                await db.SaveChangesAsync();
            }
            return Ok(new { date = St2Dates.Iso(day), entry = (object?)null });
        }

        if (entry is null)
        {
            entry = new St2JournalEntry { UserId = uid, EntryDate = day, CreatedAt = now };
            db.JournalEntries.Add(entry);
        }
        entry.Note = note;
        entry.Tags = Tags.Where(tags.Contains).ToArray();
        entry.Mood = mood;
        entry.UpdatedAt = now;
        await db.SaveChangesAsync();

        return Ok(new { date = St2Dates.Iso(day), entry = View(entry) });
    }

    // Clears the day's note. The row is kept.
    [HttpDelete("{date}")]
    public async Task<IActionResult> Clear(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!St2Dates.TryDay(date, out var day)) return BadDate();

        var entry = await db.JournalEntries.FirstOrDefaultAsync(j => j.UserId == uid && j.EntryDate == day);
        if (entry is not null)
        {
            entry.ClearedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
        }
        return NoContent();
    }

    private static object View(St2JournalEntry j) => new
    {
        date = St2Dates.Iso(j.EntryDate),
        note = j.Note,
        tags = j.Tags,
        mood = j.Mood,
        updatedAt = j.UpdatedAt
    };

    private BadRequestObjectResult BadDate() =>
        BadRequest(new { error = "That date can't be used.", code = "invalidDate" });
}