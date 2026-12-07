namespace VeggieBook.Api.SuperTracker;

// The fixed starter activities at the top of every account's My activities:
// Walking for pleasure, Running general, Bicycling general and Weight
// lifting (multiple exercises), from the original list. They cannot be
// removed or moved. The account's own activities follow them; an own
// activity of the same type as a starter is left out of the list.

public static class ActivityStarter
{
    public static readonly int[] StarterIds = [150, 161, 20, 79];

    public static bool IsStarter(int activityId) => StarterIds.Contains(activityId);
}