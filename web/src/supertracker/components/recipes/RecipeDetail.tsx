import { useState } from 'react'
import { SafeImage } from '../../../components/common/SafeImage'
import { RecipeSections } from '../../../components/veggie/RecipeSections'
import { useRecipeDetail } from '../../../hooks/useRecipeDetail'
import { useStrings } from '../../../i18n/useStrings'
import { coverSrc } from '../../../utils/coverSrc'
import type { Meal } from '../../api/food/foodLogApi'
import { LOG_TARGET, type FoodTarget } from '../../api/food/foodTarget'
import type { Recipe } from '../../api/recipes/recipesApi'
import { ST_RECIPES } from '../../strings/recipes/recipes'
import { ST_TRACKER } from '../../strings/common/tracker'
import { parseAmount, times } from '../../utils/amounts'
import { count, tenth } from '../../utils/format'
import { mealNow } from '../../utils/meals'
import { MealPills } from '../common/MealPills'
import { NutritionTable } from '../food/NutritionTable'
import '../../../styles/recipe-sections.css'

// One recipe: photo, estimate per serving, adding servings to a meal on the
// day being viewed (log or plan, by target), then the full recipe through
// the main app's RecipeSections. Limits match FoodLogController.AddRecipe.

type Props = {
  recipe: Recipe
  date: string
  dayName: string
  target?: FoodTarget
  onAdded: () => void
  onBack: () => void
}

const MIN = 0.1
const MAX = 50
const STEP = 0.5

export function RecipeDetail({ recipe, date, dayName, target = LOG_TARGET, onAdded, onBack }: Props) {
  const r = useStrings(ST_RECIPES)
  const t = useStrings(ST_TRACKER)
  const { detail, error: detailError } = useRecipeDetail(recipe.id)

  const [servingsText, setServingsText] = useState('1')
  const [meal, setMeal] = useState<Meal>(() => mealNow())
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const per = recipe.perServing
  const servings = parseAmount(servingsText)
  const valid = servings !== null && servings >= MIN && servings <= MAX
  const total = per && valid && servings !== null ? times(per, servings) : null
  const servingsTitle =
    valid && servings !== null ? `${tenth(servings)} ${servings === 1 ? r.serving : r.servingsWord}` : ''

  // Same top photo as the main app: the first photo of the full recipe.
  const topPhoto = detail ? (detail.photos[0] ?? null) : (recipe.photos[0] ?? null)

  function step(by: number) {
    const current = servings ?? 1
    const next = Math.min(MAX, Math.max(STEP, Math.round((current + by) * 2) / 2))
    setServingsText(String(next))
  }

  async function add() {
    if (!valid || servings === null) {
      setError(r.errServings)
      return
    }
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await target.addRecipe(date, { recipeId: recipe.id, servings, meal })
      const unit = servings === 1 ? r.serving : r.servingsWord
      setNotice(`${r.added}: ${recipe.title}, ${tenth(servings)} ${unit} (${t.meals[meal]}, ${dayName})`)
      onAdded()
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="st2-setup">
      <button type="button" className="st2-guide st2-back" onClick={onBack}>
        ‹ {r.back}
      </button>

      <SafeImage className="st2-recipe-photo" src={topPhoto ? coverSrc(topPhoto) : null} alt={recipe.title} />
      <h2 className="st2-food-name">{recipe.title}</h2>
      <div className="st2-recipe-tags">
        {recipe.servingsText !== '' && (
          <span className="st2-recipe-tag">
            {r.serves} {recipe.servingsText}
          </span>
        )}
        {per && <span className="st2-recipe-tag">{r.estimate}</span>}
      </div>

      {notice !== null && (
        <p className="st2-added" role="status">
          {notice}
        </p>
      )}

      {!per ? (
        <p className="st2-hint">{r.noneWhy}</p>
      ) : (
        <>
          <div className="st2-recipe-tiles">
            <div className="st2-recipe-tile">
              <span>{r.calories}</span>
              <strong>{count(per.kcal)}</strong>
            </div>
            <div className="st2-recipe-tile">
              <span>{r.vegetables}</span>
              <strong>
                {tenth(per.vegetables)} {r.cups}
              </strong>
            </div>
            <div className="st2-recipe-tile">
              <span>{r.fruits}</span>
              <strong>
                {tenth(per.fruits)} {r.cups}
              </strong>
            </div>
          </div>
          <p className="st2-hint">
            {r.perServingNote} {r.basis}
          </p>
          {recipe.status === 'review' && recipe.note && (
            <p className="st2-hint">
              {r.assumed} {recipe.note}
            </p>
          )}

          <div className="st2-field">
            <label className="st2-label" htmlFor="st2-recipe-servings">
              {r.servings}
            </label>
            <div className="st2-stepper">
              <button type="button" className="st2-stepper-btn" aria-label={r.less} onClick={() => step(-STEP)}>
                −
              </button>
              <input
                id="st2-recipe-servings"
                className="st2-input"
                inputMode="decimal"
                value={servingsText}
                onChange={(e) => setServingsText(e.target.value)}
                aria-invalid={!valid}
              />
              <button type="button" className="st2-stepper-btn" aria-label={r.more} onClick={() => step(STEP)}>
                +
              </button>
            </div>
          </div>
          {!valid && <p className="st2-error">{r.errServings}</p>}

          <h3 className="st2-plan-h2">{r.forServings}</h3>
          <NutritionTable columns={[{ title: servingsTitle, amounts: total }]} />

          <MealPills value={meal} onChange={(m) => m && setMeal(m)} />

          {error !== null && (
            <p className="st2-error" role="alert">
              {error}
            </p>
          )}

          <div className="st2-form-actions">
            <button type="button" className="st2-start" disabled={busy || !valid} onClick={() => void add()}>
              {busy ? r.adding : `${r.add} ${t.meals[meal].toLowerCase()}`}
            </button>
          </div>
        </>
      )}

      <h3 className="st2-plan-h2">{r.recipeTitle}</h3>
      {detail ? (
        <RecipeSections detail={detail} topPhoto={topPhoto} />
      ) : (
        <p className={detailError ? 'st2-error' : 'st2-hint'}>{detailError ? r.recipeFailed : r.loadingRecipe}</p>
      )}
    </div>
  )
}