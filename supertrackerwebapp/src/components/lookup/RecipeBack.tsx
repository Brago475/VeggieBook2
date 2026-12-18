import { useState, type MouseEvent } from 'react'
import { SafeImage } from '@web/components/common/SafeImage'
import { useRecipeDetail } from '@web/hooks/useRecipeDetail'
import { coverSrc } from '@web/utils/coverSrc'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { LOOKUP } from '../../strings/lookup'
import { RecipeStats } from './RecipeStats'

// Back of the recipe card: a square photo beside the title and the numbers
// per serving, then the ingredients and buttons to add one serving or open
// the full recipe.

type Props = {
  recipe: Recipe
  mealName: string
  onAdd: (recipe: Recipe) => Promise<boolean>
  onOpen: (recipe: Recipe) => void
  onBack: () => void
}

export function RecipeBack({ recipe, mealName, onAdd, onOpen, onBack }: Props) {
  const { detail, error } = useRecipeDetail(recipe.id)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const photo = detail?.photos[0] ?? recipe.photos[0] ?? null
  const per = recipe.perServing

  function stop(e: MouseEvent) {
    e.stopPropagation()
  }

  async function add() {
    setBusy(true)
    try {
      setDone(await onAdd(recipe))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stw-rc-back-body">
      <div className="stw-rc-back-top">
        <SafeImage className="stw-rc-back-photo" src={photo ? coverSrc(photo) : null} alt="" />
        <div className="stw-rc-back-text">
          <div className="stw-rc-back-head">
            <span className="stw-rc-back-kicker">
              <i />
              {LOOKUP.recipeKicker}
            </span>
            <button
              type="button"
              className="stw-rc-back-btn"
              onClick={(e) => {
                stop(e)
                onBack()
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              {LOOKUP.backToPhoto}
            </button>
          </div>
          <h3 className="stw-rc-back-title">{recipe.title}</h3>
          {per && <RecipeStats per={per} serves={recipe.servingsText} />}
        </div>
      </div>

      <span className="stw-rc-ing-h">{LOOKUP.ingredients}</span>
      {detail ? (
        <ul className="stw-rc-ing" onClick={stop}>
          {detail.ingredients.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="stw-rc-note">{error ? LOOKUP.ingredientsFailed : LOOKUP.loadingIngredients}</p>
      )}
      <p className="stw-rc-note">{LOOKUP.perServingNote}</p>

      <div className="stw-rc-actions" onClick={stop}>
        <button type="button" className="stw-rc-add" disabled={busy || !per} onClick={() => void add()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {busy ? LOOKUP.adding : done ? LOOKUP.addedShort : LOOKUP.addTo(mealName)}
        </button>
        <button type="button" className="stw-rc-full" onClick={() => onOpen(recipe)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />
          </svg>
          {LOOKUP.openFull}
        </button>
      </div>
    </div>
  )
}