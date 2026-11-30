using Microsoft.EntityFrameworkCore;

namespace VeggieBook.Api.SuperTracker;

// Names and amounts for food entries, loaded once for a set of entries.
// Custom foods are found even after they are removed, so past days still
// show them. Recipe entries use the recipe's estimate per serving.

public sealed class EntryLookup
{
    private readonly Dictionary<int, string> _foodNames;
    private readonly Dictionary<int, St2FoodValue> _values;
    private readonly Dictionary<long, St2CustomFood> _customs;
    private readonly Dictionary<string, string> _vegetableNames;
    private readonly Dictionary<int, string> _recipeNames;
    private readonly Dictionary<int, RecipeEstimate> _recipes;

    private EntryLookup(
        Dictionary<int, string> foodNames,
        Dictionary<int, St2FoodValue> values,
        Dictionary<long, St2CustomFood> customs,
        Dictionary<string, string> vegetableNames,
        Dictionary<int, string> recipeNames,
        Dictionary<int, RecipeEstimate> recipes)
    {
        _foodNames = foodNames;
        _values = values;
        _customs = customs;
        _vegetableNames = vegetableNames;
        _recipeNames = recipeNames;
        _recipes = recipes;
    }

    public static async Task<EntryLookup> LoadAsync(
        SuperTrackerContext db, IReadOnlyCollection<St2FoodEntry> entries, bool spanish)
    {
        var foodIds = entries.Where(e => e.FoodId != null).Select(e => e.FoodId!.Value).Distinct().ToArray();
        var customIds = entries.Where(e => e.CustomFoodId != null).Select(e => e.CustomFoodId!.Value).Distinct().ToArray();
        var recipeIds = entries.Where(e => e.RecipeId != null).Select(e => e.RecipeId!.Value).Distinct().ToArray();

        var names = await db.Foods.AsNoTracking()
            .Where(f => foodIds.Contains(f.Id))
            .ToDictionaryAsync(f => f.Id, f => f.Name);
        var values = await db.FoodValues.AsNoTracking()
            .Where(v => foodIds.Contains(v.FoodId))
            .ToDictionaryAsync(v => v.FoodId);
        var customs = await db.CustomFoods.AsNoTracking()
            .Where(c => customIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id);
        var vegetables = await db.Vegetables.AsNoTracking()
            .ToDictionaryAsync(g => g.Key, g => spanish ? g.NameEs : g.NameEn);
        var recipeNames = await db.VbRecipes.AsNoTracking()
            .Where(r => recipeIds.Contains(r.Id))
            .ToDictionaryAsync(r => r.Id, r => spanish ? r.TitleEs : r.TitleEn);
        var recipes = recipeIds.Length == 0
            ? new Dictionary<int, RecipeEstimate>()
            : await RecipeEstimates.LoadAsync(db, recipeIds);

        return new EntryLookup(names, values, customs, vegetables, recipeNames, recipes);
    }

    public string NameOf(St2FoodEntry e)
    {
        if (e.RecipeId is int rid && _recipeNames.TryGetValue(rid, out var recipe)) return recipe;
        if (e.VegetableKey is string key && _vegetableNames.TryGetValue(key, out var veg)) return veg;
        if (e.CustomFoodId is long cid && _customs.TryGetValue(cid, out var custom)) return custom.Name;
        if (e.FoodId is int fid && _foodNames.TryGetValue(fid, out var name)) return name;
        return "";
    }

    public FoodAmount AmountOf(St2FoodEntry e)
    {
        if (e.RecipeId is int rid && _recipes.TryGetValue(rid, out var recipe))
            return recipe.For(e.Quantity);
        if (e.CustomFoodId is long cid && _customs.TryGetValue(cid, out var custom))
            return FoodAmount.FromCustom(custom, e.Quantity);
        if (e.FoodId is int fid && _values.TryGetValue(fid, out var value))
            return FoodAmount.FromValue(value, e.Grams);
        return FoodAmount.Zero;
    }
}