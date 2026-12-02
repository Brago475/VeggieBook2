using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeggieBook.Api.Auth;
using VeggieBook.Api.Controllers;
using VeggieBook.Api.Data;

namespace VeggieBook.Api.SuperTracker;

// SuperTracker2 Food Planner for the signed-in account. Not research tracked.
//
//   GET    /api/supertracker/plans/{yyyy-MM-dd}?lang=          the plan, its totals and each meal's status
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/foods          { foodId, portionId, quantity, meal }
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/vegetables     { key, cups, meal }
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/recipes        { recipeId, servings, meal }
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/custom         { customFoodId, quantity, meal }
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/combos         { comboId, meal }
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/copy           { toDate } copies entries not yet logged
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/log            { meal } (null for all, "quick" for no meal)
//   POST   /api/supertracker/plans/{yyyy-MM-dd}/hide           hides the plan banner for that day
//   PUT    /api/supertracker/plan-entries/{id}                 { quantity, portionId, meal }
//   DELETE /api/supertracker/plan-entries/{id}                 hides the entry (deleted_at)
//
// Plans cover today to 14 days ahead (a day of slack each side for time
// zones). Limits match FoodLogController, CustomFoodsController and
// CombosController. Logging copies entries into the food log once.

public record PlanFoodRequest(int? FoodId, int? PortionId, decimal? Quantity, string? Meal);

public record PlanVegetableRequest(string? Key, decimal? Cups, string? Meal);

public record PlanRecipeRequest(int? RecipeId, decimal? Servings, string? Meal);

public record PlanCustomRequest(long? CustomFoodId, decimal? Quantity, string? Meal);

public record PlanComboRequest(long? ComboId, string? Meal);

public record PlanCopyRequest(string? ToDate);

public record PlanLogRequest(string? Meal);

public record PlanEditRequest(decimal? Quantity, int? PortionId, string? Meal);

[ApiController]
[Route("api/supertracker")]
[Authorize]
public class PlanController(SuperTrackerContext db, AccountsContext accounts) : ControllerBase
{
    public const int DaysAhead = 14;
    public const string QuickKey = "quick";

    private Guid CurrentUserId =>
        AuthSetup.UserId(User) ?? throw new InvalidOperationException("Signed-in user has no id.");

    [HttpGet("plans/{date}")]
    public async Task<IActionResult> Get(string date, [FromQuery] string? lang)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();

        var rows = await db.PlanEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.PlanDate == day)
            .OrderBy(e => e.CreatedAt)
            .ToListAsync();
        var asEntries = rows.Select(ToEntry).ToList();
        var lookup = await EntryLookup.LoadAsync(db, asEntries, Lang.IsSpanish(lang));
        var items = rows
            .Select((p, i) => (plan: p, name: lookup.NameOf(asEntries[i]), amount: lookup.AmountOf(asEntries[i])))
            .ToList();
        var hidden = await db.PlanHidden.AnyAsync(h => h.UserId == uid && h.PlanDate == day);

        Response.Headers.CacheControl = "no-store";
        return Ok(new
        {
            date = St2Dates.Iso(day),
            hidden,
            entries = items.Select(r => new
            {
                id = r.plan.Id,
                foodId = r.plan.FoodId,
                customFoodId = r.plan.CustomFoodId,
                recipeId = r.plan.RecipeId,
                name = r.name,
                vegetableKey = r.plan.VegetableKey,
                meal = r.plan.Meal,
                portion = r.plan.Portion,
                quantity = r.plan.Quantity,
                grams = r.plan.Grams,
                amounts = r.amount.Rounded(),
                logged = r.plan.LoggedAt != null
            }),
            totals = DayTotals.Sum(items.Select(r => r.amount)),
            meals = items
                .GroupBy(r => r.plan.Meal ?? QuickKey)
                .OrderBy(g => MealOrder(g.Key))
                .Select(g => new
                {
                    meal = g.Key,
                    count = g.Count(),
                    kcal = Math.Round(g.Sum(r => r.amount.Kcal), 0),
                    logged = g.All(r => r.plan.LoggedAt != null)
                })
        });
    }

    [HttpPost("plans/{date}/foods")]
    public async Task<IActionResult> AddFood(string date, [FromBody] PlanFoodRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();
        if (!IsMeal(req.Meal)) return BadMeal();
        if (req.Quantity is not decimal qty || qty < FoodLogController.MinQuantity || qty > FoodLogController.MaxQuantity)
            return BadAmount();

        var portion = await db.FoodPortions.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == req.PortionId && p.FoodId == req.FoodId);
        if (portion is null)
            return BadRequest(new { error = "Choose a food and portion.", code = "invalidFood" });

        return await AddAsync(uid, day, new St2PlanEntry
        {
            Meal = req.Meal,
            FoodId = portion.FoodId,
            Portion = portion.Description,
            Quantity = Math.Round(qty, 2),
            Grams = Math.Max(0.01m, Math.Round(portion.Grams * qty, 2))
        });
    }

    [HttpPost("plans/{date}/vegetables")]
    public async Task<IActionResult> AddVegetable(string date, [FromBody] PlanVegetableRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();
        if (req.Cups is not decimal cups || cups < FoodLogController.MinCups || cups > FoodLogController.MaxCups)
            return BadRequest(new { error = "Choose an amount from ¼ cup to 10 cups.", code = "invalidAmount" });
        if (req.Meal is not null && !IsMeal(req.Meal)) return BadMeal();

        var veg = await db.Vegetables.AsNoTracking().FirstOrDefaultAsync(g => g.Key == req.Key && g.Active);
        if (veg is null)
            return BadRequest(new { error = "Choose a vegetable.", code = "invalidVegetable" });

        return await AddAsync(uid, day, new St2PlanEntry
        {
            Meal = req.Meal,
            FoodId = veg.FoodId,
            VegetableKey = veg.Key,
            Portion = "cup",
            Quantity = Math.Round(cups, 2),
            Grams = Math.Max(0.01m, Math.Round(veg.CupGrams * cups, 2))
        });
    }

    [HttpPost("plans/{date}/recipes")]
    public async Task<IActionResult> AddRecipe(string date, [FromBody] PlanRecipeRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();
        if (!IsMeal(req.Meal)) return BadMeal();
        if (req.Servings is not decimal servings || servings < FoodLogController.MinQuantity || servings > FoodLogController.MaxQuantity)
            return BadAmount();
        if (req.RecipeId is not int recipeId)
            return BadRequest(new { error = "Choose a recipe.", code = "invalidRecipe" });

        var estimates = await RecipeEstimates.LoadAsync(db, [recipeId]);
        var active = await db.VbRecipes.AsNoTracking().AnyAsync(r => r.Id == recipeId && r.Active);
        if (!active || !estimates.TryGetValue(recipeId, out var estimate))
            return BadRequest(new { error = "This recipe has no estimate.", code = "invalidRecipe" });

        servings = Math.Round(servings, 2);
        return await AddAsync(uid, day, new St2PlanEntry
        {
            Meal = req.Meal,
            RecipeId = recipeId,
            Portion = "serving",
            Quantity = servings,
            Grams = Math.Max(0.01m, Math.Round(estimate.GramsPerServing * servings, 2))
        });
    }

    [HttpPost("plans/{date}/custom")]
    public async Task<IActionResult> AddCustom(string date, [FromBody] PlanCustomRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();
        if (!IsMeal(req.Meal)) return BadMeal();
        if (req.Quantity is not decimal qty || qty < FoodLogController.MinQuantity || qty > FoodLogController.MaxQuantity)
            return BadAmount();

        var food = await db.CustomFoods.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == req.CustomFoodId && c.UserId == uid && c.RemovedAt == null);
        if (food is null) return NotFound();

        return await AddAsync(uid, day, new St2PlanEntry
        {
            Meal = req.Meal,
            CustomFoodId = food.Id,
            Portion = food.Serving,
            Quantity = Math.Round(qty, 2),
            Grams = Math.Max(0.01m, Math.Round((food.ServingGrams ?? 1m) * qty, 2))
        });
    }

    [HttpPost("plans/{date}/combos")]
    public async Task<IActionResult> AddCombo(string date, [FromBody] PlanComboRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();
        if (!IsMeal(req.Meal)) return BadMeal();

        var combo = await db.Combos.AsNoTracking()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.Id == req.ComboId && c.UserId == uid && c.RemovedAt == null);
        if (combo is null) return NotFound();

        var now = DateTime.UtcNow;
        foreach (var i in combo.Items.OrderBy(i => i.Position))
        {
            db.PlanEntries.Add(new St2PlanEntry
            {
                UserId = uid,
                PlanDate = day,
                Meal = req.Meal,
                FoodId = i.FoodId,
                CustomFoodId = i.CustomFoodId,
                RecipeId = i.RecipeId,
                VegetableKey = i.VegetableKey,
                Portion = i.Portion,
                Quantity = i.Quantity,
                Grams = i.Grams,
                CreatedAt = now
            });
        }
        await db.SaveChangesAsync();

        return Ok(new { added = combo.Items.Count });
    }

    // Copies this day's entries not yet logged to another plan day.
    [HttpPost("plans/{date}/copy")]
    public async Task<IActionResult> Copy(string date, [FromBody] PlanCopyRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day) || !TryPlanDay(req.ToDate, out var target) || target == day)
            return BadDate();

        var source = await db.PlanEntries.AsNoTracking()
            .Where(e => e.UserId == uid && e.PlanDate == day && e.LoggedAt == null)
            .OrderBy(e => e.CreatedAt)
            .ToListAsync();

        var now = DateTime.UtcNow;
        foreach (var e in source)
        {
            db.PlanEntries.Add(new St2PlanEntry
            {
                UserId = uid,
                PlanDate = target,
                Meal = e.Meal,
                FoodId = e.FoodId,
                CustomFoodId = e.CustomFoodId,
                RecipeId = e.RecipeId,
                VegetableKey = e.VegetableKey,
                Portion = e.Portion,
                Quantity = e.Quantity,
                Grams = e.Grams,
                CreatedAt = now
            });
        }
        await db.SaveChangesAsync();

        return Ok(new { copied = source.Count });
    }

    // Copies planned entries into the food log for the plan's own day, once.
    [HttpPost("plans/{date}/log")]
    public async Task<IActionResult> Log(string date, [FromBody] PlanLogRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day) || !St2Dates.TryDay(date, out _)) return BadDate();

        var meal = req.Meal;
        if (meal is not null && meal != QuickKey && !IsMeal(meal)) return BadMeal();

        var query = db.PlanEntries.Where(e => e.UserId == uid && e.PlanDate == day && e.LoggedAt == null);
        if (meal == QuickKey) query = query.Where(e => e.Meal == null);
        else if (meal is not null) query = query.Where(e => e.Meal == meal);
        var rows = await query.OrderBy(e => e.CreatedAt).ToListAsync();

        var now = DateTime.UtcNow;
        foreach (var p in rows)
        {
            db.FoodEntries.Add(new St2FoodEntry
            {
                UserId = uid,
                EatenOn = day,
                Meal = p.Meal,
                FoodId = p.FoodId,
                CustomFoodId = p.CustomFoodId,
                RecipeId = p.RecipeId,
                VegetableKey = p.VegetableKey,
                Portion = p.Portion,
                Quantity = p.Quantity,
                Grams = p.Grams,
                CreatedAt = now
            });
            p.LoggedAt = now;
        }
        await db.SaveChangesAsync();

        return Ok(new { logged = rows.Count });
    }

    [HttpPost("plans/{date}/hide")]
    public async Task<IActionResult> Hide(string date)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();
        if (!TryPlanDay(date, out var day)) return BadDate();

        if (!await db.PlanHidden.AnyAsync(h => h.UserId == uid && h.PlanDate == day))
        {
            db.PlanHidden.Add(new St2PlanHidden { UserId = uid, PlanDate = day, HiddenAt = DateTime.UtcNow });
            await db.SaveChangesAsync();
        }
        return NoContent();
    }

    // Changes the amount, portion (USDA foods only) or meal of one planned
    // entry. Same rules as FoodLogController.EditEntry.
    [HttpPut("plan-entries/{id:long}")]
    public async Task<IActionResult> Edit(long id, [FromBody] PlanEditRequest req)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var entry = await db.PlanEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();

        var isVegetable = entry.VegetableKey is not null;
        var min = isVegetable ? FoodLogController.MinCups : FoodLogController.MinQuantity;
        var max = isVegetable ? FoodLogController.MaxCups : FoodLogController.MaxQuantity;
        if (req.Quantity is not decimal qty || qty < min || qty > max)
            return BadRequest(new { error = "Choose a different amount.", code = "invalidAmount" });
        if (req.Meal is null ? !isVegetable : !IsMeal(req.Meal)) return BadMeal();

        qty = Math.Round(qty, 2);
        var perUnit = entry.Quantity > 0 ? entry.Grams / entry.Quantity : entry.Grams;

        if (entry.FoodId is int foodId && !isVegetable && req.PortionId is int portionId)
        {
            var portion = await db.FoodPortions.AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == portionId && p.FoodId == foodId);
            if (portion is null)
                return BadRequest(new { error = "Choose a portion.", code = "invalidPortion" });
            entry.Portion = portion.Description;
            perUnit = portion.Grams;
        }

        entry.Quantity = qty;
        entry.Grams = Math.Max(0.01m, Math.Round(perUnit * qty, 2));
        entry.Meal = req.Meal;
        await db.SaveChangesAsync();

        return Ok(new { id = entry.Id });
    }

    // Hides one planned entry. The row is kept.
    [HttpDelete("plan-entries/{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var uid = CurrentUserId;
        if (await SuperTrackerAccess.IsGuestAsync(accounts, uid)) return SuperTrackerAccess.AccountRequired();

        var entry = await db.PlanEntries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == uid);
        if (entry is null) return NotFound();

        entry.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<IActionResult> AddAsync(Guid uid, DateOnly day, St2PlanEntry entry)
    {
        entry.UserId = uid;
        entry.PlanDate = day;
        entry.CreatedAt = DateTime.UtcNow;
        db.PlanEntries.Add(entry);
        await db.SaveChangesAsync();
        return Ok(new { id = entry.Id });
    }

    // Plan entries read like food entries, so the same lookup gives names and amounts.
    private static St2FoodEntry ToEntry(St2PlanEntry p) => new()
    {
        FoodId = p.FoodId,
        CustomFoodId = p.CustomFoodId,
        RecipeId = p.RecipeId,
        VegetableKey = p.VegetableKey,
        Portion = p.Portion,
        Quantity = p.Quantity,
        Grams = p.Grams
    };

    private static bool TryPlanDay(string? text, out DateOnly day)
    {
        if (!DateOnly.TryParseExact(text ?? "", "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out day))
            return false;
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        return day >= today.AddDays(-1) && day <= today.AddDays(DaysAhead + 1);
    }

    private static bool IsMeal(string? meal) => meal is not null && FoodLogController.Meals.Contains(meal);

    private static int MealOrder(string key)
    {
        var i = Array.IndexOf(FoodLogController.Meals, key);
        return i < 0 ? FoodLogController.Meals.Length : i;
    }

    private BadRequestObjectResult BadDate() =>
        BadRequest(new { error = "That date can't be used for a plan.", code = "invalidDate" });

    private BadRequestObjectResult BadMeal() =>
        BadRequest(new { error = "Choose a meal.", code = "invalidMeal" });

    private BadRequestObjectResult BadAmount() =>
        BadRequest(new { error = "Choose an amount from 0.1 to 50.", code = "invalidAmount" });
}