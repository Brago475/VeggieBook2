import { useState, type ReactNode } from 'react'
import { useStrings } from '../../../i18n/useStrings'
import type { Plan } from '../../api/common/superTrackerApi'
import { MEALS, type Amounts, type Meal } from '../../api/food/foodLogApi'
import type { useFoodLists } from '../../hooks/food/useFoodLists'
import type { useLookupAdd } from '../../hooks/lookup/useLookupAdd'
import { ST_TRACKER } from '../../strings/common/tracker'
import { ST_LOOKUP } from '../../strings/lookup/lookup'
import { ST_LOOKUP_HOME } from '../../strings/lookup/lookupHome'
import { addDays, dayLabel, longDate } from '../../utils/dates'
import { AddStatus } from './AddStatus'
import { FoodRows } from './FoodRows'
import { OPTION_ORDER, type LookupScreen } from './lookupScreen'
import { OptionIcon } from './OptionIcon'
import { RecipeCard } from './RecipeCard'
import { SearchList } from './SearchList'
import '../../styles/lookup/addPanel.css'

// Add food panel: day arrows, search, meal buttons, the options in a 3 by 2
// stack, Recent or Favorites, and the VeggieBook recipe card filling the
// rest. Typing two letters shows search results instead. Plans go up to 14
// days ahead; Past meals is log only. On the phone layout (phone), the
// macros sit under the search, and the plate and the recipe card follow the
// panel as their own cards.

type Props = {
  date: string
  today: string
  planning: boolean
  plan: Plan
  totals: Amounts
  meal: Meal
  lists: ReturnType<typeof useFoodLists>
  adds: ReturnType<typeof useLookupAdd>
  onMeal: (meal: Meal) => void
  onDateChange: (date: string) => void
  onOpen: (screen: LookupScreen) => void
  phone?: { macros: ReactNode; plate: ReactNode }
}

type ListTab = 'recent' | 'favorites'

const FOOD_ROWS = 10

export function AddPanel(props: Props) {
  const { date, today, planning, plan, totals, meal, lists, adds, onMeal, onDateChange, onOpen, phone } = props
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)
  const L = useStrings(ST_LOOKUP)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<ListTab>('recent')
  const searching = query.trim().length >= 2
  const lastDay = addDays(today, 14)
  const options = OPTION_ORDER.filter((o) => !(planning && o === 'past'))
  const items = (tab === 'recent' ? lists.recent : lists.favorites).slice(0, FOOD_ROWS)
  const mealName = t.meals[meal].toLowerCase()
  const openFood = (id: number) => onOpen({ kind: 'food', id, from: 'home' })

  const recipe = (
    <RecipeCard
      plan={plan}
      totals={totals}
      mealName={mealName}
      onOpen={(r) => onOpen({ kind: 'recipe', recipe: r })}
      onAdd={adds.addRecipe}
    />
  )

  const panel = (
    <section className="st2-lu-add st2">
      <header className="st2-lu-top">
        <h2 className="st2-lu-title">{L.addFood}</h2>
        <div className="st2-lu-day">
          <button type="button" className="st2-lu-arrow" aria-label={t.prevDay} onClick={() => onDateChange(addDays(date, -1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <span className="st2-lu-date" title={longDate(date, t.locale)}>
            {dayLabel(date, t.locale, { today: t.today, yesterday: t.yesterday })}
          </span>
          <button
            type="button"
            className="st2-lu-arrow"
            aria-label={t.nextDay}
            disabled={date >= lastDay}
            onClick={() => onDateChange(addDays(date, 1))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </header>

      <label className="st2-lu-search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.2-4.2" />
        </svg>
        <input
          type="search"
          autoComplete="off"
          value={query}
          placeholder={L.searchTo(mealName)}
          aria-label={t.searchLabel}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {phone?.macros}

      <div className="st2-lu-meals" role="group" aria-label={t.meal}>
        {MEALS.map((m) => (
          <button
            key={m}
            type="button"
            className={m === meal ? 'st2-lu-meal is-on' : 'st2-lu-meal'}
            aria-pressed={m === meal}
            onClick={() => onMeal(m)}
          >
            {t.meals[m]}
          </button>
        ))}
      </div>

      <AddStatus notice={adds.notice} error={adds.error} onDismiss={adds.dismiss} />

      {searching ? (
        <SearchList query={query} busyId={adds.busyId} onOpen={openFood} onAdd={(hit) => void adds.quickAdd(hit)} />
      ) : (
        <>
          <ul className="st2-lu-opts">
            {options.map((o) => (
              <li key={o}>
                <button type="button" className={`st2-lu-opt is-${o}`} onClick={() => onOpen({ kind: o })}>
                  <span className="st2-lu-opt-icon" aria-hidden="true">
                    <OptionIcon option={o} />
                  </span>
                  <span className="st2-lu-opt-name">{h.options[o]}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="st2-lu-tabs">
            <div role="tablist" className="st2-lu-tablist">
              {(['recent', 'favorites'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  className={tab === k ? 'st2-lu-tab is-on' : 'st2-lu-tab'}
                  onClick={() => setTab(k)}
                >
                  {k === 'recent' ? t.recent : h.options.favorites}
                </button>
              ))}
            </div>
            <span className="st2-lu-tabnote">{L.tapToAdd(mealName)}</span>
          </div>

          {lists.error !== null ? (
            <p className="st2-lu-note">{lists.error}</p>
          ) : items.length === 0 ? (
            <p className="st2-lu-note">{tab === 'recent' ? t.noRecent : t.noFavorites}</p>
          ) : (
            <FoodRows items={items} busyId={adds.busyId} onOpen={openFood} onAdd={(hit) => void adds.quickAdd(hit)} />
          )}
        </>
      )}

      {!phone && recipe}
    </section>
  )

  if (!phone) return panel

  return (
    <>
      {panel}
      {phone.plate}
      {recipe}
    </>
  )
}