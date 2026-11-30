using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// Per-serving estimates for VeggieBook recipes, from the counted ingredient
// lines in st2_recipe_line. Recipes marked "none" have no estimate.

public sealed class RecipeEstimate(
    int recipeId, decimal servings, string status, string? note, List<(St2FoodValue Value, decimal Grams)> lines)
{
    public int RecipeId { get; } = recipeId;
    public decimal Servings { get; } = servings;
    public string Status { get; } = status;
    public string? Note { get; } = note;

    // Counted ingredients for one serving: USDA values and grams.
    private List<(St2FoodValue Value, decimal Grams)> Lines { get; } = lines;

    public decimal GramsPerServing => Lines.Sum(l => l.Grams);

    public FoodAmount For(decimal servings) =>
        Lines.Aggregate(FoodAmount.Zero, (total, l) => total.Plus(FoodAmount.FromValue(l.Value, l.Grams * servings)));
}

public static class RecipeEstimates
{
    // All estimates when ids is null, otherwise only those recipes.
    public static async Task<Dictionary<int, RecipeEstimate>> LoadAsync(
        SuperTrackerContext db, IReadOnlyCollection<int>? ids)
    {
        var query = db.RecipeEstimates.AsNoTracking().Where(e => e.Status != "none" && e.Servings != null);
        if (ids is not null) query = query.Where(e => ids.Contains(e.RecipeId));
        var estimates = await query.ToListAsync();
        var recipeIds = estimates.Select(e => e.RecipeId).ToArray();

        var rows = await (
                from l in db.RecipeLines
                where l.Counted && recipeIds.Contains(l.RecipeId)
                join v in db.FoodValues on l.FoodId equals (int?)v.FoodId
                select new { l.RecipeId, l.Grams, v })
            .AsNoTracking()
            .ToListAsync();
        var byRecipe = rows.GroupBy(r => r.RecipeId).ToDictionary(g => g.Key, g => g.ToList());

        var result = new Dictionary<int, RecipeEstimate>();
        foreach (var e in estimates)
        {
            var servings = e.Servings!.Value;
            if (!byRecipe.TryGetValue(e.RecipeId, out var lines)) continue;
            var perServing = lines
                .Where(l => (l.Grams ?? 0m) > 0)
                .Select(l => (l.v, l.Grams!.Value / servings))
                .ToList();
            if (perServing.Count == 0) continue;
            result[e.RecipeId] = new RecipeEstimate(e.RecipeId, servings, e.Status, e.Note, perServing);
        }
        return result;
    }
}