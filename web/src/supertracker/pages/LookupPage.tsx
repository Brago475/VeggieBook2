import { useState } from 'react'
import { useStrings } from '../../i18n/useStrings'
import type { Plan } from '../api/common/superTrackerApi'
import { getFood, type DayTotals, type FoodHit, type Meal } from '../api/food/foodLogApi'
import type { FoodTarget } from '../api/food/foodTarget'
import { MealPills } from '../components/common/MealPills'
import { FoodLookup } from '../components/food/FoodLookup'
import { MyFoodsPanel } from '../components/food/MyFoodsPanel'
import { CombosPanel } from '../components/lookup/CombosPanel'
import { FoodCards } from '../components/lookup/FoodCards'
import { FoodScreen } from '../components/lookup/FoodScreen'
import { LookupBar } from '../components/lookup/LookupBar'
import { LookupOptions, type LookupOption } from '../components/lookup/LookupOptions'
import { PastMeals } from '../components/lookup/PastMeals'
import { SearchResults } from '../components/lookup/SearchResults'
import { SubScreen } from '../components/lookup/SubScreen'
import { TodayPlate } from '../components/lookup/TodayPlate'
import { RecipeBrowser } from '../components/recipes/RecipeBrowser'
import { useFoodLists } from '../hooks/food/useFoodLists'
import { ST_LOOKUP_HOME } from '../strings/lookup/lookupHome'
import { ST_TRACKER } from '../strings/common/tracker'
import { mealNow } from '../utils/meals'
import '../styles/lookup/lookupHome.css'

// App Look up (I5): the search bar and meal button in the top bar, the
// option buttons, Recent with quick Add, and today's plate. Typing shows
// search results. A food, an option or the plate's summary opens over the
// page. Food goes to the chosen meal on the day being viewed, in the log or
// the plan (target). The meal starts on initialMeal (Home's Add food) or
// the time of day. Past meals is log only.

type Props = {
  date: string
  today: string
  dayName: string
  plan: Plan
  totals: DayTotals | null
  target: FoodTarget
  initialMeal?: Meal | null
  onAdded: () => void
}

type Screen =
  | { kind: 'home' }
  | { kind: 'food'; id: number; from: 'home' | 'favorites' }
  | { kind: LookupOption }

const RECENT_MAX = 6

export function LookupPage({ date, today, dayName, plan, totals, target, initialMeal, onAdded }: Props) {
  const t = useStrings(ST_TRACKER)
  const h = useStrings(ST_LOOKUP_HOME)

  const [query, setQuery] = useState('')
  const [chip, setChip] = useState('all')
  const [meal, setMeal] = useState<Meal>(() => initialMeal ?? mealNow())
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [busyId, setBusyId] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const lists = useFoodLists()
  const searching = query.trim().length >= 2

  function added(message: string) {
    setNotice(message)
    setError(null)
    onAdded()
    void lists.reload()
  }

  function open(next: Screen) {
    setNotice(null)
    setError(null)
    setScreen(next)
  }

  const goHome = () => setScreen({ kind: 'home' })

  async function quickAdd(hit: FoodHit) {
    setBusyId(hit.id)
    setNotice(null)
    setError(null)
    try {
      const food = await getFood(hit.id)
      const portion = food.portions.find((p) => p.isDefault) ?? food.portions[0]
      if (!portion) throw new Error(h.noPortion)
      await target.addFood(date, { foodId: food.id, portionId: portion.id, quantity: 1, meal })
      added(`${t.added}: ${food.name}, 1 ${portion.description} (${t.meals[meal]}, ${dayName})`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '')
    } finally {
      setBusyId(null)
    }
  }

  const status = (
    <>
      {notice !== null && (
        <p className="st2-added" role="status">
          {notice}
        </p>
      )}
      {error !== null && (
        <p className="st2-error" role="alert">
          {error}
        </p>
      )}
    </>
  )

  const mealPills = <MealPills value={meal} onChange={(m) => m && setMeal(m)} />

  if (screen.kind === 'food') {
    const back = () => setScreen(screen.from === 'home' ? { kind: 'home' } : { kind: 'favorites' })
    return (
      <FoodScreen
        key={screen.id}
        id={screen.id}
        date={date}
        dayName={dayName}
        meal={meal}
        onMeal={setMeal}
        target={target}
        onAdded={(message) => {
          added(message)
          back()
        }}
        onBack={back}
      />
    )
  }

  if (screen.kind !== 'home') {
    const kind = screen.kind
    let body
    if (kind === 'recipes') {
      body = (
        <RecipeBrowser date={date} dayName={dayName} plan={plan} totals={totals} target={target} onAdded={onAdded} />
      )
    } else if (kind === 'past') {
      body = <PastMeals date={date} meal={meal} onMeal={setMeal} onCopied={added} />
    } else if (kind === 'favorites') {
      body = (
        <>
          {mealPills}
          {lists.error !== null ? (
            <p className="st2-error">{lists.error}</p>
          ) : lists.favorites.length === 0 ? (
            <p className="st2-hint">{t.noFavorites}</p>
          ) : (
            <FoodCards
              items={lists.favorites}
              busyId={busyId}
              onOpen={(id) => open({ kind: 'food', id, from: 'favorites' })}
              onAdd={(hit) => void quickAdd(hit)}
            />
          )}
        </>
      )
    } else if (kind === 'mine') {
      body = <MyFoodsPanel date={date} meal={meal} mealPicker={mealPills} target={target} onAdded={added} />
    } else if (kind === 'combos') {
      body = <CombosPanel date={date} meal={meal} onMeal={setMeal} target={target} onAdded={added} />
    } else {
      body = <FoodLookup date={date} dayName={dayName} target={target} onAdded={onAdded} />
    }

    return (
      <SubScreen title={h.options[kind]} onBack={goHome}>
        {status}
        {body}
      </SubScreen>
    )
  }

  return (
    <div className="st2lu">
      <LookupBar query={query} onQuery={setQuery} meal={meal} onMeal={setMeal} />
      {status}

      {searching ? (
        <SearchResults
          query={query}
          chip={chip}
          onChip={setChip}
          busyId={busyId}
          onOpen={(id) => open({ kind: 'food', id, from: 'home' })}
          onAdd={(hit) => void quickAdd(hit)}
        />
      ) : (
        <>
          <LookupOptions hidden={target.kind === 'plan' ? ['past'] : []} onOpen={(kind) => open({ kind })} />

          <section className="st2lu-section">
            <h2 className="st2h-section">{t.recent}</h2>
            {lists.error !== null ? (
              <p className="st2-error">{lists.error}</p>
            ) : lists.recent.length === 0 ? (
              <p className="st2-hint">{t.noRecent}</p>
            ) : (
              <FoodCards
                items={lists.recent.slice(0, RECENT_MAX)}
                busyId={busyId}
                onOpen={(id) => open({ kind: 'food', id, from: 'home' })}
                onAdd={(hit) => void quickAdd(hit)}
              />
            )}
          </section>

          <TodayPlate plan={plan} totals={totals} isToday={date === today} />
        </>
      )}
    </div>
  )
}