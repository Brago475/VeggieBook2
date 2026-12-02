namespace VeggieBook.Api.SuperTracker;

// Journal table. See db/migrations/047_supertracker_journal.sql.

public sealed class St2JournalEntry
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly EntryDate { get; set; }
    public string Note { get; set; } = "";
    public string[] Tags { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? ClearedAt { get; set; }
}