namespace VeggieBook.Api.SuperTracker;

// Weigh-in table. See db/migrations/044_supertracker_weigh_ins.sql.

public sealed class St2WeighIn
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly WeekStart { get; set; }
    public DateOnly WeighedOn { get; set; }
    public decimal WeightKg { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }
}