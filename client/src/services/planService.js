// Launch fee base depends on the plan; the plan discount then applies (payment is "coming soon"). Change amounts here only.
export const LAUNCH_FEE_TND = 150 // lowest base, shown as "from" on public pages

export const PLANS = [
  { id: 'basic', baseFee: 150, discount: 10, topRank: 50, newsletter: true, priorityReview: false, noAds: false, offers: false },
  { id: 'pro', baseFee: 200, discount: 20, topRank: 20, newsletter: true, priorityReview: true, noAds: true, offers: false, popular: true },
  { id: 'proplus', baseFee: 250, discount: 30, topRank: 10, newsletter: true, priorityReview: true, noAds: true, offers: true },
]

export const planById = (id) => PLANS.find((p) => p.id === id) || PLANS[0]
export const launchBaseFee = (planId) => planById(planId).baseFee
export const launchFee = (planId) => Math.round(launchBaseFee(planId) * (1 - planById(planId).discount / 100)) // 135 / 160 / 175
export const showsAds = (user) => user?.role === 'owner' && (user.subscriptionPlan || 'basic') === 'basic'
