import { useMemo, useState } from 'react'
import { SafeImage } from '@web/components/common/SafeImage'
import { coverSrc } from '@web/utils/coverSrc'
import { useStrings } from '@web/i18n/useStrings'
import type { Meal } from '@web/supertracker/api/food/foodLogApi'
import type { Recipe } from '@web/supertracker/api/recipes/recipesApi'
import { useRecipes } from '@web/supertracker/hooks/recipes/useRecipes'
import { ST_LOOKUP_HOME } from '@web/supertracker/strings/lookup/lookupHome'
import { count, tenth } from '@web/supertracker/utils/format'
import { LOOKUP } from '../../../strings/lookup'
import { filterRecipes, type RecipeFilter } from '../../../utils/recipeFilter'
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
  const { list, error } = useRecipes()
  const [filter, setFilter] = useState<RecipeFilter>('veg')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const items = useMemo(() => (list ? filterRecipes(list.recipes, filter, query) : []), [list, filter, query])
  const label: Record<RecipeFilter, string> = { veg: LOOKUP.filterVeg, light: LOOKUP.filterLight, all: LOOKUP.filterAll }

  async function add(recipe: Recipe) {
    setBusy(recipe.id)
    try {
      if (await onAdd(recipe)) setDone((d) => [...d, recipe.id])
    } finally {
      setBusy(null)
    }
  }

  return (
    <PopShell option="recipes" title={h.options.recipes} sub={LOOKUP.recipesSub} onClose={onClose}>
      <div className="stw-lp-tools">
        <label className="stw-lp-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m20 20-4.2-4.2" />
          </svg>
          <input
            type="search"
            autoComplete="off"
            value={query}
            placeholder={LOOKUP.searchRecipes}
            aria-label={LOOKUP.searchRecipes}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="stw-lp-chips" role="group" aria-label={LOOKUP.filterLabel}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={f === filter ? 'stw-pop-btn stw-lp-chip is-on' : 'stw-pop-btn stw-lp-chip'}
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
            >
              {label[f]}
            </button>
          ))}
        </div>
        <div className="stw-lp-bar">
          <span className="stw-pop-label">{LOOKUP.addToLabel}</span>
          <PopMeals meal={meal} onMeal={onMeal} />
        </div>
      </div>

      <div className="stw-lp-body">
        {error !== null ? (
          <p className="stw-lp-note">{error}</p>
        ) : !list ? (
          <p className="stw-lp-note">{LOOKUP.loadingRecipes}</p>
        ) : items.length === 0 ? (
          <p className="stw-lp-note">{LOOKUP.noRecipes}</p>
        ) : (
          <ul className="stw-lp-recipes">
            {items.map((r) => {
              const per = r.perServing
              const added = done.includes(r.id)
              return (
                <li key={r.id} className="stw-lp-recipe">
                  <button type="button" className="stw-lp-recipe-open" onClick={() => onOpen(r)}>
                    <SafeImage className="stw-lp-recipe-photo" src={r.photos[0] ? coverSrc(r.photos[0]) : null} alt="" />
                    <span className="stw-lp-recipe-text">
                      <strong>{r.title}</strong>
                      {per && <span>{LOOKUP.calServing(count(per.kcal))}</span>}
                      {per && per.vegetables > 0 && <span className="stw-lp-tag">{LOOKUP.vegCups(tenth(per.vegetables))}</span>}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={added ? 'stw-lp-plus is-done' : 'stw-lp-plus'}
                    disabled={busy !== null}
                    aria-label={added ? LOOKUP.addedShort : LOOKUP.addNamed(r.title)}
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