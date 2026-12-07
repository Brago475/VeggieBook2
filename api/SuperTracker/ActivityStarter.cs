using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// A starter activity list for an account that has never had one, so
// Activity does not open empty: Walking for pleasure, Running general,
// Bicycling general and Weight lifting (multiple exercises), from the
// original list. An account that ever had a list, removed rows included,
// is left as it is.

public static class ActivityStarter
{
    public static readonly int[] StarterIds = [150, 161, 20, 79];

    public static async Task EnsureAsync(SuperTrackerContext db, Guid userId)
    {
        if (await db.MyActivities.IgnoreQueryFilters().AnyAsync(m => m.UserId == userId)) return;

        var active = await db.Activities.AsNoTracking()
            .Where(a => StarterIds.Contains(a.Id) && a.Active)
            .Select(a => a.Id)
            .ToListAsync();

        var now = DateTime.UtcNow;
        short position = 0;
        foreach (var id in StarterIds.Where(active.Contains))
        {
            db.MyActivities.Add(new St2MyActivity
            {
                UserId = userId,
                ActivityId = id,
                Position = position++,
                CreatedAt = now
            });
        }

        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Another request added the list first.
            db.ChangeTracker.Clear();
        }
    }
}