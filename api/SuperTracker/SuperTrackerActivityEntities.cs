namespace VeggieBook.Api.SuperTracker;

// Activity tables. See db/migrations/043_supertracker_activities.sql.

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
// correction to the list also corrects past entries.
public sealed class St2ActivityEntry
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly DoneOn { get; set; }
    public int ActivityId { get; set; }
    public short Minutes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }
}