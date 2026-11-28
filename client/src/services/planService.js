// Plans and fees (brief v3 §7). Same constants as server/src/services/pricing.js — the server always recomputes amounts.
export const PLAN_PRICES_TND = { basic: 70, pro: 120, proplus: 160 } // per month, paid by card (demo checkout)
export const FEE_RATE = 0.0001 // 0.01% of the amount asked
export const FEE_MIN_TND = 25
export const FUNDING_WINDOW_DAYS = 90

export const PLANS = [
  { id: 'basic', price: 70, discount: 10, topRank: 50, newsletter: true, priorityReview: false, noAds: false, offers: false },
  { id: 'pro', price: 120, discount: 20, topRank: 20, newsletter: true, priorityReview: true, noAds: true, offers: false, popular: true },
  { id: 'proplus', price: 160, discount: 30, topRank: 10, newsletter: true, priorityReview: true, noAds: true, offers: true },
]

export const planById = (id) => PLANS.find((p) => p.id === id) || PLANS[0]

/** Project fee breakdown in TND: max(minimum, amount × 0.01%) then the plan discount (millimes rounding like the server). */
export function feeFor(amountNeeded, planId = 'basic') {
  const byRate = Math.round(Number(amountNeeded || 0) * 1000 * FEE_RATE) / 1000
  const base = Math.max(FEE_MIN_TND, byRate)
  const discount = planById(planId).discount
  const total = Math.round(base * (100 - discount) * 10) / 1000
  return { amount: Number(amountNeeded || 0), byRate, min: FEE_MIN_TND, base, discount, discountAmount: Math.round((base - total) * 1000) / 1000, total, usesMin: byRate < FEE_MIN_TND }
}

export const showsAds = (user) => user?.role === 'owner' && (user.subscriptionPlan || 'basic') === 'basic'
