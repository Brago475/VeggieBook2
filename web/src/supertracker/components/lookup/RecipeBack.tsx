import { useState, type MouseEvent } from 'react'
import { SafeImage } from '../../../components/common/SafeImage'
import { useRecipeDetail } from '../../../hooks/useRecipeDetail'
import { useStrings } from '../../../i18n/useStrings'
import { coverSrc } from '../../../utils/coverSrc'
import type { Recipe } from '../../api/recipes/recipesApi'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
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
  const L = useStrings(ST_LOOKUP)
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
    <div className="st2-rc-back-body">
      <div className="st2-rc-back-top">
        <SafeImage className="st2-rc-back-photo" src={photo ? coverSrc(photo) : null} alt="" />
        <div className="st2-rc-back-text">
          <div className="st2-rc-back-head">
            <span className="st2-rc-back-kicker">
              <i />
              {L.recipeKicker}
            </span>
            <button
              type="button"
              className="st2-rc-back-btn"
              onClick={(e) => {
                stop(e)
                onBack()
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              {L.backToPhoto}
            </button>
          </div>
          <h3 className="st2-rc-back-title">{recipe.title}</h3>
          {per && <RecipeStats per={per} serves={recipe.servingsText} />}
        </div>
      </div>

      <span className="st2-rc-ing-h">{L.ingredients}</span>
      {detail ? (
        <ul className="st2-rc-ing" onClick={stop}>
          {detail.ingredients.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="st2-rc-note">{error ? L.ingredientsFailed : L.loadingIngredients}</p>
      )}
      <p className="st2-rc-note">{L.perServingNote}</p>

      <div className="st2-rc-actions" onClick={stop}>
        <button type="button" className="st2-rc-add" disabled={busy || !per} onClick={() => void add()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {busy ? L.adding : done ? L.addedShort : L.addTo(mealName)}
        </button>
        <button type="button" className="st2-rc-full" onClick={() => onOpen(recipe)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" />
          </svg>
          {L.openFull}
        </button>
      </div>
    </div>
  )
}