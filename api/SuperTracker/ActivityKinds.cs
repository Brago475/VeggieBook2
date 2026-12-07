namespace VeggieBook.Api.SuperTracker;

// Icon, log form and type for each activity in the original list, worked
// out from its name.
//
// Kind: distance (time and distance), strength (exercises with sets, reps
// and weight) or other (time only). Swimming distance is in laps; the rest
// in miles.
//
// Type (GroupOf): the part of the name before the first comma, plus the
// second part when it names a kind of the activity ("Walking, uphill",
// "Bicycling, stationary") rather than a pace or effort ("Walking, 4 mph",
// "Bicycling, general"). The rest is the variant, shown in a dropdown.
// Commas inside parentheses do not split. A bracket note with numbers in
// the second part ("(1-5% grade)") moves to the variant.

public sealed record ActivityGroup(string Key, string Variant);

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

    // A second part starting with one of these is a pace or effort, not a type.
    private static readonly string[] VariantWords =
        ["general", "light", "moderate", "vigorous", "slow", "fast", "medium", "high", "low", "very", "leisure"];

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

    public static ActivityGroup GroupOf(string name)
    {
        var parts = SplitTop(name);
        if (parts.Count <= 1) return new(parts.FirstOrDefault() ?? name, "");

        var second = parts[1];
        var typeLike = char.IsLetter(second[0])
            && !VariantWords.Any(w => second.StartsWith(w, StringComparison.OrdinalIgnoreCase));
        if (!typeLike) return new(parts[0], string.Join(", ", parts.Skip(1)));

        var open = second.IndexOf('(');
        var head = (open > 0 ? second[..open] : second).Trim();
        var rest = new List<string>();
        if (open > 0)
        {
            var note = second[(open + 1)..].TrimEnd(')').Trim();
            if (note.Any(char.IsDigit)) rest.Add(note);
        }
        rest.AddRange(parts.Skip(2));
        return new($"{parts[0]}, {head}", string.Join(", ", rest));
    }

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