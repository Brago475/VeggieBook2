import { useMemo, useState } from 'react'
import { SafeImage } from '../../../components/common/SafeImage'
import { useStrings } from '../../../i18n/useStrings'
import { coverSrc } from '../../../utils/coverSrc'
import type { Meal } from '../../api/food/foodLogApi'
import type { Recipe } from '../../api/recipes/recipesApi'
import { useRecipes } from '../../hooks/recipes/useRecipes'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { count, tenth } from '../../utils/format'
import { filterRecipes, type RecipeFilter } from '../../utils/recipeFilter'
import { PopMeals } from './PopMeals'
import { PopShell } from './PopShell'

// Recipes pop-up: search, filter buttons and the recipes in two columns.
// A card opens the recipe in the Recipes section; + adds one serving.

const FILTERS: RecipeFilter[] = ['veg', 'light', 'all']

type Props = {
  meal: Meal
  onMeal: (meal: Meal) => void
  onAdd: (recipe: Recipe) => Promise<boolean>
  onOpen: (recipe: Recipe) => void
  onClose: () => void
}

export function RecipesPop({ meal, onMeal, onAdd, onOpen, onClose }: Props) {
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)
  const { list, error } = useRecipes()
  const [filter, setFilter] = useState<RecipeFilter>('veg')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const items = useMemo(() => (list ? filterRecipes(list.recipes, filter, query) : []), [list, filter, query])
  const label: Record<RecipeFilter, string> = { veg: L.filterVeg, light: L.filterLight, all: L.filterAll }

  async function add(recipe: Recipe) {
    setBusy(recipe.id)
    try {
      if (await onAdd(recipe)) setDone((d) => [...d, recipe.id])
    } finally {
      setBusy(null)
    }
  }

  return (
    <PopShell option="recipes" title={h.options.recipes} sub={L.recipesSub} onClose={onClose}>
      <div className="st2-lp-tools">
        <label className="st2-lp-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-4.2-4.2" />
          </svg>
          <input
            type="search"
            autoComplete="off"
            value={query}
            placeholder={L.searchRecipes}
            aria-label={L.searchRecipes}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="st2-lp-chips" role="group" aria-label={L.filterLabel}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={f === filter ? 'st2-pop-btn st2-lp-chip is-on' : 'st2-pop-btn st2-lp-chip'}
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
            >
              {label[f]}
            </button>
          ))}
        </div>
        <div className="st2-lp-bar">
          <span className="st2-pop-label">{L.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="st2-lp-body">
        {error !== null ? (
          <p className="st2-lp-note">{error}</p>
        ) : !list ? (
          <p className="st2-lp-note">{L.loadingRecipes}</p>
        ) : items.length === 0 ? (
          <p className="st2-lp-note">{L.noRecipes}</p>
        ) : (
          <ul className="st2-lp-recipes">
            {items.map((r) => {
              const per = r.perServing
              const added = done.includes(r.id)
              return (
                <li key={r.id} className="st2-lp-recipe">
                  <button type="button" className="st2-lp-recipe-open" onClick={() => onOpen(r)}>
                    <SafeImage className="st2-lp-recipe-photo" src={r.photos[0] ? coverSrc(r.photos[0]) : null} alt="" />
                    <span className="st2-lp-recipe-text">
                      <strong>{r.title}</strong>
                      {per && <span>{L.calServing(count(per.kcal))}</span>}
                      {per && per.vegetables > 0 && <span className="st2-lp-tag">{L.vegCups(tenth(per.vegetables))}</span>}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={added ? 'st2-lp-plus is-done' : 'st2-lp-plus'}
                    disabled={busy !== null}
                    aria-label={added ? L.addedShort : L.addNamed(r.title)}
                    onClick={() => void add(r)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={added ? 'M5 12.5l4.5 4.5L19 7.5' : 'M12 5v14M5 12h14'} />
                    </svg>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </PopShell>
  )
}