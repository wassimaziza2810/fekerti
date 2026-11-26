import api from './api'

// Flouci payments. The server computes every amount and confirms with Flouci; the browser only follows the checkout link.
export const paymentService = {
  /** Start a checkout and leave for Flouci (or the local mock checkout). */
  async checkout(body) {
    const { data } = await api.post('/payments', body)
    window.location.assign(data.link)
    return data
  },
  payPlan: (plan) => paymentService.checkout({ purpose: 'plan', plan }),
  payProjectFee: (projectId) => paymentService.checkout({ purpose: 'projectFee', projectId }),
  /** Return page: the server verifies with Flouci and applies the effect once. Resolves to { payment, user }. */
  verify: (id) => api.get(`/payments/${id}/verify`).then((r) => r.data),
  mockComplete: (id, outcome) => api.post(`/payments/${id}/mock`, { outcome }).then((r) => r.data),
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
