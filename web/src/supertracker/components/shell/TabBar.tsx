import { useStrings } from '../../../i18n/useStrings'
import { ST_LOOKUP } from '../../strings/food/lookup'
import { ST_PROGRESS } from '../../strings/progress/progress'
import { ST_RECIPES } from '../../strings/recipes/recipes'
import { ST_TODAY } from '../../strings/home/today'

// SuperTracker2 sections. More tabs join as screens are built.

export type Tab = 'today' | 'lookup' | 'recipes' | 'progress' | 'plan'

type Props = {
  value: Tab
  onChange: (tab: Tab) => void
}

export function TabBar({ value, onChange }: Props) {
  const t = useStrings(ST_TODAY)
  const l = useStrings(ST_LOOKUP)
  const r = useStrings(ST_RECIPES)
  const p = useStrings(ST_PROGRESS)
  const tabs: [Tab, string][] = [
    ['today', t.tabToday],
    ['lookup', l.tab],
    ['recipes', r.tab],
    ['progress', p.tab],
    ['plan', t.tabPlan],
  ]

  return (
    <nav className="st2-tabs" aria-label={t.tabs}>
      {tabs.map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`st2-tab${value === key ? ' is-on' : ''}`}
          aria-current={value === key ? 'page' : undefined}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}