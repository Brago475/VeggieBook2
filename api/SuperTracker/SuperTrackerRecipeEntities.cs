namespace VeggieBook.Api.SuperTracker;

// Recipe estimate tables (db/migrations/040) and read-only views of the
// VeggieBook recipe, photo and vegetable tables. SuperTracker2 never writes
// to the VeggieBook tables.

public sealed class St2RecipeEstimate
{
    public int RecipeId { get; set; }
    public decimal? Servings { get; set; }
    public string Status { get; set; } = "";
    public string? Note { get; set; }
}

public sealed class St2RecipeLine
{
    public int RecipeId { get; set; }
    public int Position { get; set; }
    public int? FoodId { get; set; }
    public decimal? Grams { get; set; }
    public bool Counted { get; set; }
    public string Status { get; set; } = "";
    public string? Note { get; set; }
}

public sealed class VbRecipe
{
    public int Id { get; set; }
    public string VegetableCode { get; set; } = "";
    public bool Active { get; set; }
    public string TitleEn { get; set; } = "";
    public string TitleEs { get; set; } = "";
    public string ServingsEn { get; set; } = "";
    public string ServingsEs { get; set; } = "";
}

public sealed class VbRecipePhoto
{
    public long Id { get; set; }
    public int RecipeId { get; set; }
    public int Position { get; set; }
    public string ImagePath { get; set; } = "";
}

public sealed class VbVegetable
{
    public string Code { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string NameEs { get; set; } = "";
    public bool Active { get; set; }
    public int SortOrder { get; set; }
}