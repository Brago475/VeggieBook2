import { useMemo, useState, type CSSProperties } from 'react'
import { SafeImage } from '@web/components/common/SafeImage'
import { coverSrc } from '@web/utils/coverSrc'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { useRecipes } from '@web/supertracker/hooks/recipes/useRecipes'
import { count } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../strings/lookup'
import '../../styles/lookup/recipeSlides.css'

// VeggieBook recipes slideshow at the bottom of the Add food panel. Only
// recipes with an estimate. While the day is short on vegetables, recipes
// that fit the calories left and add the most vegetables come first.

const SHOWN = 3
const MAX_SLIDES = 12

type Props = {
  plan: Plan
  totals: Amounts
  onOpen: (recipe: Recipe) => void
}

export function RecipeSlides({ plan, totals, onOpen }: Props) {
  const { list } = useRecipes()
  const [first, setFirst] = useState(0)
  const vegLeft = plan.servings.vegetables.min - totals.vegetables
  const calLeft = plan.calories - totals.kcal

  const recipes = useMemo(() => {
    if (!list) return []
    const ready = list.recipes.filter((x) => x.perServing !== null)
    if (vegLeft <= 0) return ready.slice(0, MAX_SLIDES)
    const fits = (x: Recipe) => calLeft <= 0 || (x.perServing?.kcal ?? 0) <= calLeft
    const veg = (x: Recipe) => x.perServing?.vegetables ?? 0
    return [...ready]
      .sort((a, b) => Number(fits(b)) - Number(fits(a)) || veg(b) - veg(a))
      .slice(0, MAX_SLIDES)
  }, [list, vegLeft, calLeft])

  if (recipes.length === 0) return null

  const last = Math.max(0, recipes.length - SHOWN)
  const start = Math.min(first, last)
  const end = Math.min(start + SHOWN, recipes.length)

  return (
    <div className="stw-rs">
      <div className="stw-rs-head">
        <span className="stw-rs-title">
          <h3>{LOOKUP.recipesTitle}</h3>
          <span>{LOOKUP.recipesCount(start + 1, end, recipes.length)}</span>
        </span>
        <span className="stw-rs-arrows">
          <button
            type="button"
            className="stw-rs-arrow"
            aria-label={LOOKUP.prevRecipes}
            disabled={start === 0}
            onClick={() => setFirst(start - 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="stw-rs-arrow"
            aria-label={LOOKUP.nextRecipes}
            disabled={start >= last}
            onClick={() => setFirst(start + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </span>
      </div>

      <div className="stw-rs-view">
        <ul className="stw-rs-track" style={{ '--i': start } as CSSProperties}>
          {recipes.map((x, i) => {
            const shown = i >= start && i < end
            const photo = x.photos[0] ?? null
            return (
              <li key={x.id} className="stw-rs-item" aria-hidden={shown ? undefined : true}>
                <button type="button" className="stw-rs-card" tabIndex={shown ? 0 : -1} onClick={() => onOpen(x)}>
                  <SafeImage className="stw-rs-photo" src={photo ? coverSrc(photo) : null} />
                  <span className="stw-rs-text">
                    <strong>{x.title}</strong>
                    <span>{LOOKUP.recipeMeta(String(count(x.perServing?.kcal ?? 0)), x.servingsText)}</span>
                  </span>
                  <span className="stw-rs-open" aria-hidden="true">
                    <span className="stw-rs-pill">
                      <svg viewBox="0 0 24 24">
                        <path d="M6 3h10a2 2 0 0 1 2 2v16l-7-3-7 3V5a2 2 0 0 1 2-2z" />
                      </svg>
                      {LOOKUP.openRecipe}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}