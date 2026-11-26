import api from './api'
import { orNull } from './store'

/** Investors are users: the investor id is the user id. */
export const investorIdFor = (user) => user?.id ?? null

export const investorService = {
  hallOfFame: (limit = 12) => api.get('/investors', { params: { limit } }).then((r) => r.data.investors),
  getById: (id) => api.get(`/investors/${id}`).then((r) => r.data.investor, orNull),

  /** Portfolio of the logged-in investor: investments confirmed by both sides. */
  portfolio: () => api.get('/investors/me/portfolio').then((r) => r.data),

  /** The investor's own top 5, from their ratings (highest first). */
  myTop5: () => api.get('/investors/me/top5').then((r) => r.data.items),
}
