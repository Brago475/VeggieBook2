import { useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { SafeImage } from '@web/components/common/SafeImage'
import { coverSrc } from '@web/utils/coverSrc'
import type { Plan } from '@web/supertracker/api/common/superTrackerApi'
import type { Amounts } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { useRecipes } from '@web/supertracker/hooks/recipes/useRecipes'
import { count, tenth } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../strings/lookup'
import { recipePicks } from '../../utils/recipePicks'
import { RecipeBack } from './RecipeBack'
import { RecipeStats } from './RecipeStats'
import '../../styles/lookup/recipeCard.css'

// VeggieBook recipe card at the bottom of the Add food panel: the recipe's
// photo with its title, dots and arrows to move between recipes, and Open.
// Hover shows the numbers per serving; a click flips the card to the
// ingredients and an Add button.

type Props = {
  plan: Plan
  totals: Amounts
  mealName: string
  onOpen: (recipe: Recipe) => void
  onAdd: (recipe: Recipe) => Promise<boolean>
}

export function RecipeCard({ plan, totals, mealName, onOpen, onAdd }: Props) {
  const { list } = useRecipes()
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const picks = useMemo(() => (list ? recipePicks(list.recipes, plan, totals) : []), [list, plan, totals])

  if (picks.length === 0) return null

  const at = Math.min(index, picks.length - 1)
  const recipe = picks[at]
  const per = recipe.perServing
  const photo = recipe.photos[0] ?? null
  const frontTab = flipped ? -1 : 0

  function go(step: number) {
    setFlipped(false)
    setIndex((at + step + picks.length) % picks.length)
  }

  function stop(e: MouseEvent) {
    e.stopPropagation()
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    setFlipped((f) => !f)
  }

  return (
    <div className="stw-rc">
      <div
        className={flipped ? 'stw-rc-in is-flipped' : 'stw-rc-in'}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? LOOKUP.showPhoto : LOOKUP.showDetails(recipe.title)}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={onKey}
      >
        <div className="stw-rc-face stw-rc-front" aria-hidden={flipped}>
          <SafeImage className="stw-rc-photo" src={photo ? coverSrc(photo) : null} alt="" />
          <span className="stw-rc-shade" />

          <span className="stw-rc-dots" aria-hidden="true">
            {picks.map((x, i) => (
              <i key={x.id} className={i === at ? 'is-on' : undefined} />
            ))}
          </span>

          {per && (
            <span className="stw-rc-badge">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 10 5 19c-1 1-2 0-1-1l9-9" />
                <path d="M10 7a4 4 0 0 1 7 7" />
                <path d="M15 4l1 3M20 9l-3-1M18 3l-1 3" />
              </svg>
              {LOOKUP.vegCups(tenth(per.vegetables))}
            </span>
          )}

          <span className="stw-rc-title">
            <strong>{recipe.title}</strong>
            <span className="stw-rc-kicker">
              <i />
              {LOOKUP.recipeKicker}
            </span>
            {per && (
              <span className="stw-rc-meta">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" />
                </svg>
                {LOOKUP.recipeMeta(String(count(per.kcal)), recipe.servingsText)}
              </span>
            )}
          </span>

          {per && (
            <span className="stw-rc-info">
              <strong>{recipe.title}</strong>
              <RecipeStats per={per} serves={recipe.servingsText} />
              <span className="stw-rc-tip">{LOOKUP.clickForIngredients}</span>
            </span>
          )}

          <span className="stw-rc-nav" onClick={stop}>
            <button
              type="button"
              className="stw-rc-arrow"
              tabIndex={frontTab}
              aria-label={LOOKUP.prevRecipe}
              disabled={picks.length < 2}
              onClick={() => go(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="stw-rc-arrow"
              tabIndex={frontTab}
              aria-label={LOOKUP.nextRecipe}
              disabled={picks.length < 2}
              onClick={() => go(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
            <button type="button" className="stw-rc-open" tabIndex={frontTab} onClick={() => onOpen(recipe)}>
              {LOOKUP.open}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </span>
        </div>

        <div className="stw-rc-face stw-rc-back" aria-hidden={!flipped}>
          {flipped && (
            <RecipeBack
              key={recipe.id}
              recipe={recipe}
              mealName={mealName}
              onAdd={onAdd}
              onOpen={onOpen}
              onBack={() => setFlipped(false)}
            />
          )}
        </div>
      </div>
    </div>
  )
}