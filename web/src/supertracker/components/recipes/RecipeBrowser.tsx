import { useMemo, useState } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { DayTotals } from '../../api/food/foodLogApi'
import { LOG_TARGET, type FoodTarget } from '../../api/food/foodTarget'
import type { Recipe } from '../../api/recipes/recipesApi'
import type { Plan } from '../../api/common/superTrackerApi'
import { useRecipes } from '../../hooks/recipes/useRecipes'
import { ST_RECIPES } from '../../strings/recipes/recipes'
import { tenth } from '../../utils/format'
import { RecipeDetail } from './RecipeDetail'
import { RecipeRow } from './RecipeRow'
import '../../styles/recipes/recipes.css'

// Recipes tab: VeggieBook recipes with an estimate per serving. While the
// day is short on vegetables, recipes that help most (and fit the calories
// left) come first. Search and vegetable chips filter the full list.
// Recipes go to the log or the plan (target). The frame's top bar shows
// the title. initialRecipeId opens that recipe once the list has loaded
// (the website's Look up sends people here).

type Props = {
  date: string
  dayName: string
  plan: Plan
  totals: DayTotals | null
  target?: FoodTarget
  initialRecipeId?: number | null
  onAdded: () => void
}

const SUGGESTIONS = 3
const MIN_VEG_PER_SERVING = 0.5

export function RecipeBrowser({ date, dayName, plan, totals, target = LOG_TARGET, initialRecipeId = null, onAdded }: Props) {
  const r = useStrings(ST_RECIPES)
  const { list, error, reload } = useRecipes()

  const [query, setQuery] = useState('')
  const [vegetable, setVegetable] = useState<string | null>(null)
  const [open, setOpen] = useState<Recipe | null>(null)
  const [initialDone, setInitialDone] = useState(initialRecipeId === null)

  // Opens the asked-for recipe once, on the first render that has the list.
  if (!initialDone && list) {
    setInitialDone(true)
    const found = list.recipes.find((x) => x.id === initialRecipeId)
    if (found) setOpen(found)
  }

  const vegLeft = plan.servings.vegetables.min - (totals?.vegetables ?? 0)
  const calLeft = plan.calories - (totals?.kcal ?? 0)

  const filtered = useMemo(() => {
    if (!list) return []
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return list.recipes.filter(
      (x) =>
        (vegetable === null || x.vegetable === vegetable) &&
        words.every((w) => x.title.toLowerCase().includes(w)),
    )
  }, [list, query, vegetable])

  const suggestions = useMemo(() => {
    if (!list || vegLeft <= 0) return []
    return list.recipes
      .filter((x) => x.perServing !== null && x.perServing.vegetables >= MIN_VEG_PER_SERVING)
      .filter((x) => calLeft <= 0 || (x.perServing?.kcal ?? 0) <= calLeft)
      .sort((a, b) => (b.perServing?.vegetables ?? 0) - (a.perServing?.vegetables ?? 0))
      .slice(0, SUGGESTIONS)
  }, [list, vegLeft, calLeft])

  if (open) {
    return (
      <div className="st2-addfood">
        <RecipeDetail
          recipe={open}
          date={date}
          dayName={dayName}
          target={target}
          onAdded={onAdded}
          onBack={() => setOpen(null)}
        />
      </div>
    )
  }

  const browsing = query.trim() === '' && vegetable === null

  return (
    <div className="st2-addfood">
      <p className="st2-hint">{r.intro}</p>

      {error !== null ? (
        <>
          <p className="st2-error">{error}</p>
          <button type="button" className="st2-guide" onClick={() => void reload()}>
            {r.retry}
          </button>
        </>
      ) : !list ? (
        <p className="st2-hint">{r.loading}</p>
      ) : (
        <>
          <div className="st2-field">
            <label className="st2-label" htmlFor="st2-recipe-search">
              {r.searchLabel}
            </label>
            <input
              id="st2-recipe-search"
              className="st2-input"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="st2-chips" role="group" aria-label={r.searchLabel}>
            <button
              type="button"
              className={`st2-chip${vegetable === null ? ' is-on' : ''}`}
              aria-pressed={vegetable === null}
              onClick={() => setVegetable(null)}
            >
              {r.all}
            </button>
            {list.vegetables.map((v) => (
              <button
                key={v.code}
                type="button"
                className={`st2-chip${vegetable === v.code ? ' is-on' : ''}`}
                aria-pressed={vegetable === v.code}
                onClick={() => setVegetable(v.code)}
              >
                {v.name}
              </button>
            ))}
          </div>

          {browsing && suggestions.length > 0 && (
            <>
              <h3 className="st2-plan-h2">{r.suggestTitle}</h3>
              <p className="st2-hint">
                {tenth(vegLeft)} {r.suggestHint}
              </p>
              <ul className="st2-recipe-list">
                {suggestions.map((x) => (
                  <RecipeRow key={x.id} recipe={x} onOpen={setOpen} />
                ))}
              </ul>
              <h3 className="st2-plan-h2">{r.allTitle}</h3>
            </>
          )}

          {filtered.length === 0 ? (
            <p className="st2-hint">{r.noMatch}</p>
          ) : (
            <ul className="st2-recipe-list">
              {filtered.map((x) => (
                <RecipeRow key={x.id} recipe={x} onOpen={setOpen} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}