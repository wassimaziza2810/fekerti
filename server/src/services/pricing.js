// Prices and fees (brief v3 §7). Amounts in integer millimes (1 TND = 1000). Change values here and in client/src/services/planService.js.
export const PLAN_PRICES = { pro: 29000, proplus: 59000 } // per month; Basic is free
export const PLAN_DISCOUNT = { basic: 10, pro: 20, proplus: 30 } // % off the project fee
export const FEE_RATE = 0.0001 // 0.01% of the amount asked
export const feeMinMillimes = () => (Number(process.env.PROJECT_FEE_MIN_TND) || 25) * 1000
export const PLAN_DAYS = 30

/** Project fee: max(minimum, amount × 0.01%) − plan discount. Everything in millimes, rounded once. */
export function projectFee(amountNeededTnd, plan = 'basic') {
  const byRate = Math.round(Number(amountNeededTnd) * 1000 * FEE_RATE)
  const base = Math.max(feeMinMillimes(), byRate)
  const discount = PLAN_DISCOUNT[plan] ?? 10
  const total = Math.round((base * (100 - discount)) / 100)
  return { byRate, min: feeMinMillimes(), base, discount, total }
}
