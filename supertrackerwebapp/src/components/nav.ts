import type { SiteTab } from '../routes'
import { SITE } from '../strings/site'
import type { IconName } from './NavIcons'

// Website sections. The sidebar shows every group; on narrow screens the
// bottom bar holds BAR_TABS and the mini menu holds MENU_TABS.

export type NavItem = {
  id: SiteTab
  label: string
  icon: IconName
}

export type NavGroup = {
  id: string
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    id: 'track',
    label: SITE.groupTrack,
    items: [
      { id: 'today', label: SITE.today, icon: 'today' },
      { id: 'lookup', label: SITE.lookup, icon: 'lookup' },
      { id: 'recipes', label: SITE.recipes, icon: 'recipes' },
    ],
  },
  {
    id: 'progress',
    label: SITE.groupProgress,
    items: [
      { id: 'progress', label: SITE.progress, icon: 'progress' },
      { id: 'reports', label: SITE.reports, icon: 'reports' },
    ],
  },
  {
    id: 'plan',
    label: SITE.groupPlan,
    items: [{ id: 'plan', label: SITE.plan, icon: 'plan' }],
  },
]

export const navItems: NavItem[] = navGroups.flatMap((g) => g.items)

export const BAR_TABS: SiteTab[] = ['today', 'lookup', 'progress', 'plan']
export const MENU_TABS: SiteTab[] = ['recipes', 'reports']

export function navItem(id: SiteTab): NavItem {
  return navItems.find((i) => i.id === id) ?? navItems[0]
}