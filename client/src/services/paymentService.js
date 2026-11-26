import api from './api'

// Payments with the demo card checkout. The server computes every amount and applies the effect once.
export const paymentService = {
  /** Create the payment, then open the card checkout page. */
  async checkout(body) {
    const { data } = await api.post('/payments', body)
    window.location.assign(data.link)
    return data
  },
  payPlan: (plan) => paymentService.checkout({ purpose: 'plan', plan }),
  payProjectFee: (projectId) => paymentService.checkout({ purpose: 'projectFee', projectId }),
  /** Return page: current status of the payment + the refreshed user. Resolves to { payment, user }. */
  verify: (id) => api.get(`/payments/${id}/verify`).then((r) => r.data),
  /** Demo card: test numbers only (4242 4242 4242 4242…). Resolves to { payment, user }. */
  payWithCard: (id, card) => api.post(`/payments/${id}/pay`, card).then((r) => r.data),
  mine: () => api.get('/payments/mine').then((r) => r.data.payments),
  // admin
  list: (status) => api.get('/admin/payments', { params: { status: status || undefined } }).then((r) => r.data.payments),
  markRefunded: (id, note) => api.patch(`/admin/payments/${id}/refunded`, { note }).then(() => true),
  // investments (funding counts once owner and investor both confirm)
  investments: () => api.get('/investments').then((r) => r.data.investments),
  recordInvestment: (projectId, amount, date) => api.post('/investments', { projectId, amount, date }).then((r) => r.data.investment),
  confirmInvestment: (id) => api.patch(`/investments/${id}/confirm`).then(() => true),
}

/** Millimes -> TND number (3 decimals). */
export const tnd = (millimes) => Number(millimes || 0) / 1000
