namespace VeggieBook.Api.SuperTracker;

// Activity tables. See db/migrations/043_supertracker_activities.sql,
// 048_supertracker_activity_details.sql and 049_supertracker_activity_status.sql.

// One activity from the original SuperTracker list. Intensity follows the
// original rule: under 3 METs light, 3 to 5.9 moderate, 6 or more vigorous.
public sealed class St2Activity
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public decimal Mets { get; set; }
    public string Intensity { get; set; } = "";
    public bool Muscle { get; set; }
    public bool Bone { get; set; }
    public short Position { get; set; }
    public bool Active { get; set; }
}

// One logged activity. Intensity and flags are read from St2Activity, so a
// correction to the list also corrects past entries. Only done entries count
// toward the week. For an active entry, Minutes is the goal until it is
// finished; for a planned entry, the planned length.
public sealed class St2ActivityEntry
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly DoneOn { get; set; }
    public int ActivityId { get; set; }
    public short Minutes { get; set; }
    public decimal? Distance { get; set; }
    public string? DistanceUnit { get; set; }
    public string Note { get; set; } = "";
    public string Status { get; set; } = ActivityStatus.Done;
    public DateTime? StartedAt { get; set; }
    public string? PartOfDay { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }
}

// One activity in an account's own list, in the order the account chose.
public sealed class St2MyActivity
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public int ActivityId { get; set; }
    public short Position { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? RemovedAt { get; set; }
}

// One exercise of a strength entry. Replaced exercises get RemovedAt.
public sealed class St2ActivitySet
{
    public long Id { get; set; }
    public long EntryId { get; set; }
    public short Position { get; set; }
    public string Exercise { get; set; } = "";
    public short Sets { get; set; }
    public short Reps { get; set; }
    public decimal WeightLb { get; set; }
    public DateTime? RemovedAt { get; set; }
}

// Entry status: done, in progress (active) or not started (planned).
public static class ActivityStatus
{
    public const string Done = "done";
    public const string Active = "active";
    public const string Planned = "planned";

    public static readonly string[] All = [Done, Active, Planned];
}

// Part of the day an entry was done or is planned for.
public static class PartsOfDay
{
    public static readonly string[] All = ["morning", "afternoon", "evening"];
}