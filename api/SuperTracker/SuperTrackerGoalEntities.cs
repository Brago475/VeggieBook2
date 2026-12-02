namespace VeggieBook.Api.SuperTracker;

// Goal tables. See db/migrations/045_supertracker_goals.sql.

// One goal: a preset (PresetKey) or the account's own text (CustomText).
// Status is active, completed or removed.
public sealed class St2Goal
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public string? PresetKey { get; set; }
    public string? CustomText { get; set; }
    public string Status { get; set; } = "active";
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime? RemovedAt { get; set; }
}

// One tapped day for a goal checked by hand.
public sealed class St2GoalCheck
{
    public long Id { get; set; }
    public long GoalId { get; set; }
    public DateOnly CheckedOn { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? RemovedAt { get; set; }
}