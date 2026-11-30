using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Auth;
using VeggieBook.Api.Controllers;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// VeggieBook recipes in SuperTracker2, with an estimate per serving built
// from each recipe's ingredients (db/supertracker/recipe_estimates.sql).
//
//   GET /api/supertracker/recipes?lang=        vegetables and every recipe with its estimate
//   GET /api/supertracker/recipes/{id}?lang=   one recipe
//
// status is "ready", "review" (estimate with assumptions) or "none" (no
// estimate; perServing is null and the recipe can't be logged). Recipes are
// logged through FoodLogController. VeggieBook tables are only read.

[ApiController]
[Route("api/supertracker/recipes")]
[Authorize]
public class RecipesController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    private Guid CurrentUserId =>
        AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? lang)
    {
        if (await SuperTrackerAccess.IsGuestAsync(accounts, CurrentUserId)) return SuperTrackerAccess.AccountRequired();
        var es = Lang.IsSpanish(lang);

        var recipes = await LoadRecipesAsync(null);
        var codes = recipes.Select(r => r.Recipe.VegetableCode).Distinct().ToArray();
        var vegetables = await db.VbVegetables.AsNoTracking()
            .Where(v => v.Active && codes.Contains(v.Code))
            .OrderBy(v => v.SortOrder)
            .ToListAsync();
        var photos = await PhotosAsync(recipes.Select(r => r.Recipe.Id).ToArray());
        var estimates = await RecipeEstimates.LoadAsync(db, null);

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            vegetables = vegetables.Select(v => new { code = v.Code, name = es ? v.NameEs : v.NameEn }),
            recipes = recipes.Select(r => Shape(r.Recipe, r.Estimate, photos, estimates, es))
        });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id, [FromQuery] string? lang)
    {
        if (await SuperTrackerAccess.IsGuestAsync(accounts, CurrentUserId)) return SuperTrackerAccess.AccountRequired();
        var es = Lang.IsSpanish(lang);

        var found = await LoadRecipesAsync(id);
        if (found.Count == 0) return NotFound();
        var photos = await PhotosAsync([id]);
        var estimates = await RecipeEstimates.LoadAsync(db, [id]);

        Response.Headers.CacheControl = "no-store";
        return Ok(Shape(found[0].Recipe, found[0].Estimate, photos, estimates, es));
    }

    // Active recipes that have an estimate row (every recipe with ingredients).
    private async Task<List<(VbRecipe Recipe, St2RecipeEstimate Estimate)>> LoadRecipesAsync(int? id)
    {
        var query =
            from r in db.VbRecipes
            where r.Active
            join e in db.RecipeEstimates on r.Id equals e.RecipeId
            select new { r, e };
        if (id is int one) query = query.Where(x => x.r.Id == one);

        var rows = await query.AsNoTracking().OrderBy(x => x.r.TitleEn).ToListAsync();
        return rows.Select(x => (x.r, x.e)).ToList();
    }

    private async Task<Dictionary<int, List<string>>> PhotosAsync(int[] recipeIds)
    {
        var rows = await db.VbRecipePhotos.AsNoTracking()
            .Where(p => recipeIds.Contains(p.RecipeId))
            .OrderBy(p => p.Position)
            .Select(p => new { p.RecipeId, p.ImagePath })
            .ToListAsync();
        return rows.GroupBy(p => p.RecipeId).ToDictionary(g => g.Key, g => g.Select(p => p.ImagePath).ToList());
    }

    private static object Shape(
        VbRecipe r, St2RecipeEstimate e, Dictionary<int, List<string>> photos,
        Dictionary<int, RecipeEstimate> estimates, bool es)
    {
        estimates.TryGetValue(r.Id, out var estimate);
        return new
        {
            id = r.Id,
            title = es ? r.TitleEs : r.TitleEn,
            vegetable = r.VegetableCode,
            servingsText = es ? r.ServingsEs : r.ServingsEn,
            servings = estimate?.Servings,
            status = estimate is null ? "none" : e.Status,
            note = e.Note,
            photos = photos.TryGetValue(r.Id, out var list) ? list : new List<string>(),
            perServing = estimate?.For(1m).Rounded()
        };
    }
}