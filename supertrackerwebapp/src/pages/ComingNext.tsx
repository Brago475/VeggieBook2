import { navItem } from '../components/nav'
import type { SiteTab } from '../routes'
import { SITE } from '../strings/site'

// Placeholder for each section until its SuperTracker2 screen is connected.

export function ComingNext({ tab }: { tab: SiteTab }) {
  return (
    <section className="site-card">
      <h2 className="site-card-title">{navItem(tab).label}</h2>
      <p className="site-card-text">{SITE.comingText}</p>
    </section>
  )
}