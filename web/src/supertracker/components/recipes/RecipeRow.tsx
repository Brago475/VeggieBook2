import { SafeImage } from '../../../components/common/SafeImage'
import { useStrings } from '../../../i18n/useStrings'
import { coverSrc } from '../../../utils/coverSrc'
import type { Recipe } from '../../api/recipes/recipesApi'
import { ST_RECIPES } from '../../strings/recipes/recipes'
import { count, tenth } from '../../utils/format'

// One recipe in a list: photo, title and its estimate per serving.

type Props = {
  recipe: Recipe
  onOpen: (recipe: Recipe) => void
}

export function RecipeRow({ recipe, onOpen }: Props) {
  const r = useStrings(ST_RECIPES)
  const per = recipe.perServing
  const photo = recipe.photos[0] ?? null

  return (
    <li>
      <button type="button" className="st2-recipe-row" onClick={() => onOpen(recipe)}>
        <SafeImage className="st2-recipe-thumb" src={photo ? coverSrc(photo) : null} />
        <span className="st2-recipe-text">
          <span className="st2-recipe-name">{recipe.title}</span>
          <span className="st2-hint">
            {per
              ? `${r.about} ${count(per.kcal)} ${r.cal}, ${tenth(per.vegetables)} ${r.vegCups} ${r.perServing}`
              : r.noEstimate}
          </span>
        </span>
      </button>
    </li>
  )
}