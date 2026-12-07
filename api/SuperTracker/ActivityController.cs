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
//   GET    /api/supertracker/activities/types?q=               one entry per type: the main types, or every type matching q
//   GET    /api/supertracker/activities/recent                 activities this account logged lately
//   GET    /api/supertracker/activities/{id}/variants          every activity of the same type
//   GET    /api/supertracker/my-activities                     the fixed starters, then the account's own list
//   POST   /api/supertracker/my-activities                     { activityId } adds to the end
//   PUT    /api/supertracker/my-activities/order               { activityIds } sets the order of own activities
//   DELETE /api/supertracker/my-activities/{activityId}        hides an own activity (removed_at)
//   GET    /api/supertracker/days/{yyyy-MM-dd}/activities      the day's activities and its week
//   POST   /api/supertracker/days/{yyyy-MM-dd}/activities      { activityId, minutes, distance?, note?, sets?, status?, partOfDay? }
//   PUT    /api/supertracker/activity-entries/{id}             { minutes, distance?, note?, sets?, status?, partOfDay? }
//   POST   /api/supertracker/activity-entries/{id}/start       not started to in progress
//   POST   /api/supertracker/activity-entries/{id}/finish      { minutes?, partOfDay? } in progress to done
//   DELETE /api/supertracker/activity-entries/{id}             hides the entry (deleted_at)
//
// My activities: the starters (ActivityStarter) come first with fixed true
// and cannot be removed or moved; adding a starter, or an activity of a
// starter's type, changes nothing.
//
// Status is done (default), active (in progress, with a start time) or
// planned (not started). Only done entries count toward the week. For an
// active entry, minutes is the goal until it is finished; finish takes the
// minutes the client timed, or the time since start.
//
// Weeks run Sunday to Saturday. Toward the weekly goal, moderate minutes
// count once and vigorous minutes twice; light minutes are logged but not
// counted. Intensity comes from the activity list (the original METs rule).
// Muscle days are days with at least one done muscle strengthening activity.
//
// Every activity carries its type (group) and variant (ActivityKinds).
// Details follow the activity's kind: distance for distance activities,
// sets for strength activities, a note for any. On edit, a detail left out
// keeps its value; distance 0 clears it; partOfDay "" clears it; sets
// replace the old ones, which get removed_at.

public record ActivitySetRequest(string? Exercise, int? Sets, int? Reps, decimal? WeightLb);

public record AddActivityRequest(
    int? ActivityId, int? Minutes, decimal? Distance, string? Note, ActivitySetRequest[]? Sets,
    string? Status, string? PartOfDay);

public record EditActivityRequest(
    int? Minutes, decimal? Distance, string? Note, ActivitySetRequest[]? Sets,
    string? Status, string? PartOfDay);

public record FinishActivityRequest(int? Minutes, string? PartOfDay);

public record AddMyActivityRequest(int? ActivityId);

public record OrderMyActivitiesRequest(int[]? ActivityIds);

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class ActivityController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    public const int MinMinutes = 1;
    public const int MaxMinutes = 1440;
    public const int WeeklyGoal = 150;
    public const int MuscleGoal = 2;
    public const int MaxNote = 500;
    public const int MaxExercises = 20;
    public const int MaxMyActivities = 30;
    public const decimal MaxDistance = 1000m;
    private const int SearchLimit = 50;
    private const int RecentLimit = 10;

    public static readonly string[] Categories = ["walking", "conditioning", "sports", "home", "occupation", "other"];

    // The main types in Add an activity, by icon, in this order.
    private static readonly string[] TypeOrder =
    [
        "walking", "running", "cycling", "lifting", "swimming", "yoga", "hiking", "dancing",
        "basketball", "soccer", "tennis", "gardening", "jumprope", "rowing", "stretching"
    ];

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

    // One entry per type with its icon, kind count and the kind to log by
    // default. Without q: the main types (those with their own icon). With
    // q: every type whose name, or one of whose kinds, has all the words.
    [HttpGet("activities/types")]
    public async Task<IActionResult> Types([FromQuery] string? q)
    {
        if (await SuperTrackerAccess.IsGuestAsync(accounts, CurrentUserId)) return SuperTrackerAccess.AccountRequired();

        var all = await db.Activities.AsNoTracking().Where(a => a.Active).OrderBy(a => a.Position).ToListAsync();
        var words = (q ?? "")
            .Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Take(6)
            .ToArray();

        bool Has(string text) => words.All(w => text.Contains(w, StringComparison.OrdinalIgnoreCase));

        var types = all
            .GroupBy(a => ActivityKinds.GroupOf(a.Name).Key)
            .Select(g => new { Key = g.Key, Members = g.ToList(), Icon = ActivityKinds.IconOf(g.First().Name) })
            .Where(t => words.Length == 0
                ? t.Icon != ActivityKinds.OtherIcon
                : Has(t.Key) || t.Members.Any(m => Has(m.Name)))
            .OrderBy(t => TypeRank(t.Icon))
            .ThenBy(t => t.Members[0].Position)
            .Take(SearchLimit)
            .Select(t => new
            {
                group = t.Key,
                icon = t.Icon,
                kind = ActivityKinds.KindOf(t.Members[0].Name),
                count = t.Members.Count,
                pick = Shape(PickOf(t.Members))
            })
            .ToList();

        Response.Headers.CacheControl = "no-store";
        return Ok(types);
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

    // Every active activity of the same type, in list order.
    [HttpGet("activities/{id:int}/variants")]
    public async Task<IActionResult> Variants(int id)
    {
        if (await SuperTrackerAccess.IsGuestAsync(accounts, CurrentUserId)) return SuperTrackerAccess.AccountRequired();

        var all = await db.Activities.AsNoTracking().Where(a => a.Active).OrderBy(a => a.Position).ToListAsync();
        var self = all.FirstOrDefault(a => a.Id == id);
        if (self is null) return NotFound();

        var key = ActivityKinds.GroupOf(self.Name).Key;
        Response.Headers.CacheControl = "no-store";
        return Ok(all.Where(a => ActivityKinds.GroupOf(a.Name).Key == key).Select(Shape));
    }

    [HttpGet("my-activities")]
    public async Task<IActionResult> MyActivities()
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var starters = await StartersAsync();
        var starterGroups = starters.Select(a => ActivityKinds.GroupOf(a.Name).Key).ToHashSet();

        var own = (await (
                    from m in db.MyActivities
                    where m.UserId == uid
                    join a in db.Activities on m.ActivityId equals a.Id
                    where a.Active
                    orderby m.Position, m.CreatedAt
                    select a)
                .AsNoTracking()
                .ToListAsync())
            .Where(a => !ActivityStarter.IsStarter(a.Id) && !starterGroups.Contains(ActivityKinds.GroupOf(a.Name).Key));

        Response.Headers.CacheControl = "no-store";
        return Ok(starters.Select(a => Mine(a, true)).Concat(own.Select(a => Mine(a, false))));
    }

    [HttpPost("my-activities")]
    public async Task<IActionResult> AddMyActivity([FromBody] AddMyActivityRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var activity = req.ActivityId is int id
            ? await db.Activities.AsNoTracking().FirstOrDefaultAsync(a => a.Id == id && a.Active)
            : null;
        if (activity is null) return BadActivity();

        // A starter, or an activity of a starter's type, is already in the list.
        var starterGroups = (await StartersAsync()).Select(a => ActivityKinds.GroupOf(a.Name).Key).ToHashSet();
        if (ActivityStarter.IsStarter(activity.Id) || starterGroups.Contains(ActivityKinds.GroupOf(activity.Name).Key))
            return Ok(new { activityId = activity.Id });

        var mine = await db.MyActivities.Where(m => m.UserId == uid).ToListAsync();
        if (mine.Any(m => m.ActivityId == activity.Id)) return Ok(new { activityId = activity.Id });
        if (mine.Count >= MaxMyActivities)
            return BadRequest(new { error = "Your list can hold up to 30 activities.", code = "listFull" });

        db.MyActivities.Add(new St2MyActivity
        {
            UserId = uid,
            ActivityId = activity.Id,
            Position = (short)(mine.Count == 0 ? 0 : mine.Max(m => m.Position) + 1),
            CreatedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
        return Ok(new { activityId = activity.Id });
    }

    [HttpPut("my-activities/order")]
    public async Task<IActionResult> OrderMyActivities([FromBody] OrderMyActivitiesRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var order = req.ActivityIds ?? [];
        var mine = await db.MyActivities.Where(m => m.UserId == uid).ToListAsync();
        if (order.Length != order.Distinct().Count() || order.Any(id => mine.All(m => m.ActivityId != id)))
            return BadRequest(new { error = "That order does not match your list.", code = "invalidOrder" });

        var position = 0;
        foreach (var id in order)
            mine.First(m => m.ActivityId == id).Position = (short)position++;
        foreach (var m in mine.Where(m => !order.Contains(m.ActivityId)).OrderBy(m => m.Position))
            m.Position = (short)position++;

        await db.SaveChangesAsync();
        return NoContent();
    }

    // Hides an own activity from the account's list. The row is kept.
    // Starters cannot be removed.
    [HttpDelete("my-activities/{activityId:int}")]
    public async Task<IActionResult> RemoveMyActivity(int activityId)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (ActivityStarter.IsStarter(activityId))
            return Bad("Starter activities stay in your list.", "fixedActivity");

        var row = await db.MyActivities.FirstOrDefaultAsync(m => m.UserId == uid && m.ActivityId == activityId);
        if (row is null) return NotFound();

        row.RemovedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return NoContent();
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

        var dayIds = rows.Where(r => r.e.DoneOn == day).Select(r => r.e.Id).ToList();
        var setsOf = (await db.ActivitySets.AsNoTracking()
                .Where(s => dayIds.Contains(s.EntryId))
                .OrderBy(s => s.Position)
                .ToListAsync())
            .GroupBy(s => s.EntryId)
            .ToDictionary(g => g.Key, g => g.ToList());

        var done = rows.Where(r => r.e.Status == ActivityStatus.Done).ToList();
        var moderate = done.Where(r => r.a.Intensity == "moderate").Sum(r => (int)r.e.Minutes);
        var vigorous = done.Where(r => r.a.Intensity == "vigorous").Sum(r => (int)r.e.Minutes);
        var light = done.Where(r => r.a.Intensity == "light").Sum(r => (int)r.e.Minutes);
        var muscleDays = done.Where(r => r.a.Muscle).Select(r => r.e.DoneOn).Distinct().Count();

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            date = Iso(day),
            entries = rows.Where(r => r.e.DoneOn == day).Select(r =>
            {
                var g = ActivityKinds.GroupOf(r.a.Name);
                return new
                {
                    id = r.e.Id,
                    activityId = r.a.Id,
                    name = r.a.Name,
                    group = g.Key,
                    variant = g.Variant,
                    category = r.a.Category,
                    intensity = r.a.Intensity,
                    muscle = r.a.Muscle,
                    icon = ActivityKinds.IconOf(r.a.Name),
                    kind = ActivityKinds.KindOf(r.a.Name),
                    minutes = r.e.Minutes,
                    distance = r.e.Distance,
                    distanceUnit = r.e.DistanceUnit,
                    note = r.e.Note,
                    status = r.e.Status,
                    startedAt = r.e.StartedAt is DateTime s ? DateTime.SpecifyKind(s, DateTimeKind.Utc) : (DateTime?)null,
                    partOfDay = r.e.PartOfDay,
                    sets = (setsOf.TryGetValue(r.e.Id, out var list) ? list : []).Select(x => new
                    {
                        exercise = x.Exercise,
                        sets = x.Sets,
                        reps = x.Reps,
                        weightLb = x.WeightLb
                    })
                };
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
                muscleGoal = MuscleGoal,
                days = Enumerable.Range(0, 7).Select(i =>
                {
                    var d = start.AddDays(i);
                    var dayRows = done.Where(r => r.e.DoneOn == d).ToList();
                    return new
                    {
                        date = Iso(d),
                        minutes = dayRows.Sum(r => (int)r.e.Minutes),
                        countedMinutes = dayRows.Sum(r => Counted(r.a.Intensity, r.e.Minutes))
                    };
                })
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

        var status = req.Status ?? ActivityStatus.Done;
        if (!ActivityStatus.All.Contains(status)) return BadStatus();
        if (!ValidPart(req.PartOfDay)) return BadPartOfDay();

        var activity = req.ActivityId is int id
            ? await db.Activities.AsNoTracking().FirstOrDefaultAsync(a => a.Id == id && a.Active)
            : null;
        if (activity is null) return BadActivity();

        var kind = ActivityKinds.KindOf(activity.Name);
        if (BadDetails(kind, req.Distance, req.Note, req.Sets) is { } bad) return bad;

        await using var tx = await db.Database.BeginTransactionAsync();

        var now = DateTime.UtcNow;
        var entry = new St2ActivityEntry
        {
            UserId = uid,
            DoneOn = day,
            ActivityId = activity.Id,
            Minutes = (short)minutes,
            Status = status,
            StartedAt = status == ActivityStatus.Active ? now : null,
            PartOfDay = string.IsNullOrEmpty(req.PartOfDay) ? null : req.PartOfDay,
            CreatedAt = now
        };
        SetDistance(entry, activity.Name, req.Distance);
        if (req.Note is not null) entry.Note = req.Note.Trim();
        db.ActivityEntries.Add(entry);
        await db.SaveChangesAsync();

        if (req.Sets is { Length: > 0 } sets)
        {
            AddSets(entry.Id, sets);
            await db.SaveChangesAsync();
        }

        await tx.CommitAsync();
        return Ok(new { id = entry.Id });
    }

    [HttpPut("activity-entries/{id:long}")]
    public async Task<IActionResult> Edit(long id, [FromBody] EditActivityRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (req.Minutes is not int minutes || minutes < MinMinutes || minutes > MaxMinutes) return BadMinutes();
        if (req.Status is string st && !ActivityStatus.All.Contains(st)) return BadStatus();
        if (!ValidPart(req.PartOfDay)) return BadPartOfDay();

        var entry = await db.ActivityEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();

        var activity = await db.Activities.AsNoTracking().FirstAsync(a => a.Id == entry.ActivityId);
        var kind = ActivityKinds.KindOf(activity.Name);
        if (BadDetails(kind, req.Distance, req.Note, req.Sets) is { } bad) return bad;

        await using var tx = await db.Database.BeginTransactionAsync();

        var now = DateTime.UtcNow;
        entry.Minutes = (short)minutes;
        SetDistance(entry, activity.Name, req.Distance);
        if (req.Note is not null) entry.Note = req.Note.Trim();
        if (req.PartOfDay is not null) entry.PartOfDay = req.PartOfDay.Length == 0 ? null : req.PartOfDay;

        if (req.Status is string next && next != entry.Status)
        {
            if (next == ActivityStatus.Active) entry.StartedAt = now;
            else if (next == ActivityStatus.Planned) entry.StartedAt = null;
            entry.Status = next;
        }
        entry.UpdatedAt = now;

        if (req.Sets is { } sets)
        {
            foreach (var old in await db.ActivitySets.Where(s => s.EntryId == entry.Id).ToListAsync())
                old.RemovedAt = now;
            AddSets(entry.Id, sets);
        }

        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new { id = entry.Id });
    }

    // Not started to in progress. The start time is now.
    [HttpPost("activity-entries/{id:long}/start")]
    public async Task<IActionResult> Start(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var entry = await db.ActivityEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();
        if (entry.Status != ActivityStatus.Planned)
            return Bad("That activity has already started.", "notPlanned");

        var now = DateTime.UtcNow;
        entry.Status = ActivityStatus.Active;
        entry.StartedAt = now;
        entry.UpdatedAt = now;
        await db.SaveChangesAsync();
        return Ok(new { id = entry.Id });
    }

    // In progress to done, with the timed minutes or the time since start.
    [HttpPost("activity-entries/{id:long}/finish")]
    public async Task<IActionResult> Finish(long id, [FromBody] FinishActivityRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (req.Minutes is int m && (m < MinMinutes || m > MaxMinutes)) return BadMinutes();
        if (!ValidPart(req.PartOfDay)) return BadPartOfDay();

        var entry = await db.ActivityEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();
        if (entry.Status != ActivityStatus.Active || entry.StartedAt is not DateTime started)
            return Bad("That activity is not in progress.", "notActive");

        var now = DateTime.UtcNow;
        var minutes = req.Minutes
            ?? Math.Clamp((int)Math.Round((now - started).TotalMinutes), MinMinutes, MaxMinutes);

        entry.Minutes = (short)minutes;
        entry.Status = ActivityStatus.Done;
        if (!string.IsNullOrEmpty(req.PartOfDay)) entry.PartOfDay = req.PartOfDay;
        entry.UpdatedAt = now;
        await db.SaveChangesAsync();
        return Ok(new { id = entry.Id, minutes });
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

    // The starter activities that are still active, in starter order.
    private async Task<List<St2Activity>> StartersAsync()
    {
        var rows = await db.Activities.AsNoTracking()
            .Where(a => ActivityStarter.StarterIds.Contains(a.Id) && a.Active)
            .ToListAsync();
        return ActivityStarter.StarterIds
            .Select(id => rows.FirstOrDefault(a => a.Id == id))
            .OfType<St2Activity>()
            .ToList();
    }

    // A type's place in Add an activity: main types in TypeOrder, then the rest.
    private static int TypeRank(string icon)
    {
        var i = Array.IndexOf(TypeOrder, icon);
        return i < 0 ? TypeOrder.Length : i;
    }

    // The kind logged by default: the general kind, else the first moderate
    // kind, else the first kind.
    private static St2Activity PickOf(List<St2Activity> members) =>
        members.FirstOrDefault(m =>
        {
            var v = ActivityKinds.GroupOf(m.Name).Variant;
            return v.Length == 0 || v.StartsWith("General", StringComparison.OrdinalIgnoreCase);
        })
        ?? members.FirstOrDefault(m => m.Intensity == "moderate")
        ?? members[0];

    // Distance 0 clears it; null keeps the current value.
    private static void SetDistance(St2ActivityEntry entry, string activityName, decimal? distance)
    {
        if (distance is not decimal d) return;
        entry.Distance = d == 0 ? null : Math.Round(d, 2);
        entry.DistanceUnit = d == 0 ? null : ActivityKinds.UnitOf(activityName);
    }

    private void AddSets(long entryId, ActivitySetRequest[] sets)
    {
        for (var i = 0; i < sets.Length; i++)
        {
            db.ActivitySets.Add(new St2ActivitySet
            {
                EntryId = entryId,
                Position = (short)i,
                Exercise = sets[i].Exercise!.Trim(),
                Sets = (short)sets[i].Sets!.Value,
                Reps = (short)sets[i].Reps!.Value,
                WeightLb = Math.Round(sets[i].WeightLb ?? 0, 1)
            });
        }
    }

    // Distance is for distance activities only, sets for strength activities only.
    private static BadRequestObjectResult? BadDetails(string kind, decimal? distance, string? note, ActivitySetRequest[]? sets)
    {
        if (distance is decimal d && (d < 0 || d > MaxDistance || (kind != ActivityKinds.Distance && d != 0)))
            return Bad("Enter a distance from 0 to 1000.", "invalidDistance");

        if (note is not null && note.Trim().Length > MaxNote)
            return Bad("Keep the note under 500 characters.", "invalidNote");

        if (sets is null) return null;
        if (sets.Length > 0 && kind != ActivityKinds.Strength)
            return Bad("Exercises are for strength activities.", "invalidSets");
        if (sets.Length > MaxExercises)
            return Bad("Add up to 20 exercises.", "invalidSets");

        foreach (var s in sets)
        {
            var name = s.Exercise?.Trim() ?? "";
            if (name.Length is < 1 or > 60) return Bad("Name each exercise.", "invalidExercise");
            if (s.Sets is not (>= 1 and <= 50)) return Bad("Enter sets from 1 to 50.", "invalidSets");
            if (s.Reps is not (>= 1 and <= 500)) return Bad("Enter reps from 1 to 500.", "invalidReps");
            if (s.WeightLb is decimal w && (w < 0 || w > 2000)) return Bad("Enter a weight from 0 to 2000 lb.", "invalidWeight");
        }
        return null;
    }

    // Null keeps the current value; "" clears it.
    private static bool ValidPart(string? part) =>
        part is null || part.Length == 0 || PartsOfDay.All.Contains(part);

    private static int Counted(string intensity, short minutes) => intensity switch
    {
        "vigorous" => minutes * 2,
        "moderate" => minutes,
        _ => 0
    };

    private static object Shape(St2Activity a)
    {
        var g = ActivityKinds.GroupOf(a.Name);
        return new
        {
            id = a.Id,
            name = a.Name,
            group = g.Key,
            variant = g.Variant,
            category = a.Category,
            intensity = a.Intensity,
            mets = a.Mets,
            muscle = a.Muscle,
            icon = ActivityKinds.IconOf(a.Name),
            kind = ActivityKinds.KindOf(a.Name),
            distanceUnit = ActivityKinds.UnitOf(a.Name)
        };
    }

    // An activity in My activities; fixed marks a starter.
    private static object Mine(St2Activity a, bool isFixed)
    {
        var g = ActivityKinds.GroupOf(a.Name);
        return new
        {
            id = a.Id,
            name = a.Name,
            group = g.Key,
            variant = g.Variant,
            category = a.Category,
            intensity = a.Intensity,
            mets = a.Mets,
            muscle = a.Muscle,
            icon = ActivityKinds.IconOf(a.Name),
            kind = ActivityKinds.KindOf(a.Name),
            distanceUnit = ActivityKinds.UnitOf(a.Name),
            @fixed = isFixed
        };
    }

    // Weeks start on Sunday.
    private static DateOnly WeekStart(DateOnly day) =>
        day.AddDays(-(int)day.DayOfWeek);

    private static string Iso(DateOnly day) =>
        day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string EscapeLike(string text) =>
        text.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");

    private static BadRequestObjectResult Bad(string error, string code) =>
        new(new { error, code });

    private BadRequestObjectResult BadDate() =>
        BadRequest(new { error = "That date can't be used.", code = "invalidDate" });

    private BadRequestObjectResult BadMinutes() =>
        BadRequest(new { error = "Enter minutes from 1 to 1440.", code = "invalidMinutes" });

    private BadRequestObjectResult BadActivity() =>
        BadRequest(new { error = "Choose an activity.", code = "invalidActivity" });

    private BadRequestObjectResult BadStatus() =>
        BadRequest(new { error = "Choose done, in progress or not started.", code = "invalidStatus" });

    private BadRequestObjectResult BadPartOfDay() =>
        BadRequest(new { error = "Choose morning, afternoon or evening.", code = "invalidPartOfDay" });
}