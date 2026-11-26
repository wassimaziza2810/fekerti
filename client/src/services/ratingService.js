import api from './api'
import { invalidateProjects } from './projectService'

export const ratingService = {
  /** Investor rates a project 1..5 (can change it; 0 removes it). */
  rate: (projectId, stars, comment) => api.post(`/projects/${encodeURIComponent(projectId)}/rating`, { stars, comment }).then((r) => (invalidateProjects(), r.data.stars)),
  myRatings: () => api.get('/ratings/mine').then((r) => r.data.ratings),

  /** Ratings received by an owner across their projects: average, 5..1 histogram, latest feedback (with investorName). */
  receivedBy: (ownerEmail) => api.get('/ratings/received', { params: { ownerEmail } }).then((r) => r.data),
}
