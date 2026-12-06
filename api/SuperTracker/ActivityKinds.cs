namespace VeggieBook.Api.SuperTracker;

// Icon and log form for each activity in the original list, worked out from
// the first part of its name (before the first comma). Kinds: distance
// (time and distance), strength (exercises with sets, reps and weight) and
// other (time only). Swimming distance is in laps; the rest in miles.

public static class ActivityKinds
{
    public const string Distance = "distance";
    public const string Strength = "strength";
    public const string Other = "other";

    public const string Miles = "mi";
    public const string Laps = "laps";

    public const string OtherIcon = "other";

    private static readonly (string Icon, string[] Words)[] Rules =
    [
        ("lifting", ["weight", "resistance", "strength", "body building", "bodybuilding", "power lifting"]),
        ("running", ["running", "jogging"]),
        ("walking", ["walking"]),
        ("cycling", ["bicycling", "cycling"]),
        ("swimming", ["swimming"]),
        ("rowing", ["rowing", "canoeing", "kayaking", "paddle"]),
        ("hiking", ["hiking", "backpacking", "climbing"]),
        ("yoga", ["yoga", "pilates", "tai chi"]),
        ("dancing", ["dancing", "dance", "ballet", "aerobics", "zumba"]),
        ("basketball", ["basketball"]),
        ("soccer", ["soccer"]),
        ("tennis", ["tennis", "racquetball", "badminton", "squash", "pickleball", "handball"]),
        ("jumprope", ["rope"]),
        ("gardening", ["gardening", "mowing", "raking", "yard", "lawn", "weeding", "digging"]),
        ("stretching", ["stretching", "calisthenics"])
    ];

    private static readonly HashSet<string> DistanceIcons = ["walking", "running", "cycling", "swimming", "rowing", "hiking"];

    public static string IconOf(string name)
    {
        var first = name.Split(',', 2)[0].Trim().ToLowerInvariant();
        foreach (var (icon, words) in Rules)
            if (words.Any(first.Contains)) return icon;
        return OtherIcon;
    }

    public static string KindOf(string name)
    {
        var icon = IconOf(name);
        if (icon == "lifting") return Strength;
        return DistanceIcons.Contains(icon) ? Distance : Other;
    }

    public static string? UnitOf(string name) => KindOf(name) switch
    {
        Distance => IconOf(name) == "swimming" ? Laps : Miles,
        _ => null
    };
}