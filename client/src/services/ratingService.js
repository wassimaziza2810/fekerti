import { FEEDBACK } from '../data/activity'
import { PROJECTS } from '../data/projects'
import { store, delay } from './store'
import { ratingStats } from './ranking'

export const ratingService = {
  /** Investor rates a project 1..5 (can change it; 0 removes it). */
  rate(projectId, stars) {
    const ratings = store.user('ratings', {})
    if (stars) ratings[projectId] = stars
    else delete ratings[projectId]
    store.setUser('ratings', ratings)
    return delay(stars, 120)
  },
  myRatings: () => delay(store.user('ratings', {})),

  /** Ratings received by an owner across their projects: average, 5..1 histogram, latest feedback. */
  receivedBy(ownerEmail) {
    const mine = PROJECTS.filter((p) => p.ownerEmail === ownerEmail)
    const histogram = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    mine.forEach((p) => [1, 2, 3, 4, 5].forEach((k) => (histogram[k] += p.ratings[k] || 0)))
    const ids = new Set(mine.map((p) => p.id))
    const feedback = FEEDBACK.filter((f) => ids.has(f.projectId)).sort((a, b) => new Date(b.at) - new Date(a.at))
    return delay({ histogram, ...ratingStats(histogram), feedback })
  },
}
