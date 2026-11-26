import { INVESTORS } from '../data/investors'
import { PROJECTS } from '../data/projects'
import { store, delay, currentUser } from './store'

/** The dummy investor profile linked to the logged-in investor (demo accounts match by email). */
export const investorIdFor = (user) => INVESTORS.find((i) => i.email === user?.email)?.id || (user ? `u${user.id}` : null)

export const investorService = {
  hallOfFame: (limit = 12) => delay([...INVESTORS].sort((a, b) => b.fameScore - a.fameScore).slice(0, limit)),
  getById: (id) => delay(INVESTORS.find((i) => i.id === id) || null),
  byIdSync: (id) => INVESTORS.find((i) => i.id === id) || null,

  /** Portfolio of the logged-in investor: investments from the dataset. */
  portfolio() {
    const id = investorIdFor(currentUser())
    const items = PROJECTS.flatMap((p) => p.investments.filter((inv) => inv.investorId === id).map((inv) => ({ ...inv, project: p }))).sort((a, b) => new Date(b.date) - new Date(a.date))
    const bySector = {}
    items.forEach((i) => (bySector[i.project.sector] = (bySector[i.project.sector] || 0) + i.amount))
    return delay({ items, total: items.reduce((s, i) => s + i.amount, 0), count: new Set(items.map((i) => i.project.id)).size, bySector })
  },

  /** The investor's own top 5, from their ratings (highest first). */
  myTop5() {
    const ratings = store.user('ratings', {})
    return delay(
      Object.entries(ratings)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([projectId, stars]) => ({ project: PROJECTS.find((p) => p.id === projectId) || store.shared('launched', []).find((p) => p.id === projectId), stars }))
        .filter((x) => x.project),
    )
  },
}
