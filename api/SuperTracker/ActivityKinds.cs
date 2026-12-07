namespace VeggieBook.Api.SuperTracker;

// Icon, log form and type for each activity in the original list, worked
// out from its name.
//
// Kind: distance (time and distance), strength (exercises with sets, reps
// and weight) or other (time only). Swimming distance is in laps; the rest
// in miles.
//
// Type (GroupOf): activities of the same family share one broad type, for
// example every walk is Walking and every run or jog is Running. The variant
// is the rest of the name, or the whole name when its first part is not the
// family word ("Race walking", "Jogging, general"). Names outside every
// family are typed by the part before the first comma. Commas inside
// parentheses do not split.

public sealed record ActivityGroup(string Key, string Variant);

public static class ActivityKinds
{
    public const string Distance = "distance";
    public const string Strength = "strength";
    public const string Other = "other";

    public const string Miles = "mi";
    public const string Laps = "laps";

    public const string OtherIcon = "other";

    private static readonly (string Icon, string Type, string[] Words)[] Rules =
    [
        ("lifting", "Weight lifting", ["weight", "resistance", "strength", "body building", "bodybuilding", "power lifting"]),
        ("running", "Running", ["running", "jogging"]),
        ("walking", "Walking", ["walking"]),
        ("cycling", "Cycling", ["bicycling", "cycling"]),
        ("swimming", "Swimming", ["swimming"]),
        ("rowing", "Rowing and paddling", ["rowing", "canoeing", "kayaking", "paddle"]),
        ("hiking", "Hiking and climbing", ["hiking", "backpacking", "climbing"]),
        ("yoga", "Yoga", ["yoga", "pilates", "tai chi"]),
        ("dancing", "Dancing", ["dancing", "dance", "ballet", "aerobics", "zumba"]),
        ("basketball", "Basketball", ["basketball"]),
        ("soccer", "Soccer", ["soccer"]),
        ("tennis", "Racket sports", ["tennis", "racquetball", "badminton", "squash", "pickleball", "handball"]),
        ("jumprope", "Jumping rope", ["rope"]),
        ("gardening", "Yard work", ["gardening", "mowing", "raking", "yard", "lawn", "weeding", "digging"]),
        ("stretching", "Stretching", ["stretching", "calisthenics"])
    ];

    private static readonly HashSet<string> DistanceIcons = ["walking", "running", "cycling", "swimming", "rowing", "hiking"];

    public static string IconOf(string name) =>
        RuleOf(name.Split(',', 2)[0].Trim())?.Icon ?? OtherIcon;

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

    public static ActivityGroup GroupOf(string name)
    {
        var parts = SplitTop(name);
        var first = parts.FirstOrDefault() ?? name.Trim();
        var rest = string.Join(", ", parts.Skip(1));

        if (RuleOf(first) is not { } rule)
            return new(first, Capitalize(rest));

        var lower = first.ToLowerInvariant();
        var named = lower == rule.Type.ToLowerInvariant() || rule.Words.Contains(lower);
        return new(rule.Type, Capitalize(named ? rest : name.Trim()));
    }

    private static (string Icon, string Type, string[] Words)? RuleOf(string first)
    {
        var lower = first.ToLowerInvariant();
        foreach (var rule in Rules)
            if (rule.Words.Any(lower.Contains)) return rule;
        return null;
    }

    private static string Capitalize(string text) =>
        text.Length == 0 ? text : char.ToUpperInvariant(text[0]) + text[1..];

    // Splits on commas outside parentheses.
    private static List<string> SplitTop(string name)
    {
        var parts = new List<string>();
        var depth = 0;
        var start = 0;
        for (var i = 0; i < name.Length; i++)
        {
            if (name[i] == '(') depth++;
            else if (name[i] == ')') depth = Math.Max(0, depth - 1);
            else if (name[i] == ',' && depth == 0)
            {
                parts.Add(name[start..i].Trim());
                start = i + 1;
            }
        }
        parts.Add(name[start..].Trim());
        return parts.Where(p => p.Length > 0).ToList();
    }
}