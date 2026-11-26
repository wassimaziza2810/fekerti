/**
 * Ranking score for the Top lists (0..1):
 *   score = 0.45 * (average / 5)                   quality
 *         + 0.20 * min(1, log10(1 + nRatings) / 2) confidence: saturates at ~100 ratings
 *         + 0.20 * min(1, log10(1 + likes) / 3)    popularity: saturates at ~1000 likes
 *         + 0.15 * exp(-ageDays / 90)               recency: halves roughly every 2 months
 *
 * Plan visibility (brief §6.4): Pro+ can reach ranks 1-10, Pro ranks 11-20 at best, Basic ranks 21-50 at best.
 * rankProjects() fills slots in that order, each tier by score, so a plan sets the best reachable rank.
 */
export function ratingStats(ratings) {
  const count = [1, 2, 3, 4, 5].reduce((s, k) => s + (ratings[k] || 0), 0)
  const sum = [1, 2, 3, 4, 5].reduce((s, k) => s + k * (ratings[k] || 0), 0)
  return { count, average: count ? sum / count : 0 }
}

export function score(p, now = Date.now()) {
  const { count, average } = ratingStats(p.ratings)
  const ageDays = Math.max(0, (now - new Date(p.createdAt)) / 86400000)
  return 0.45 * (average / 5) + 0.2 * Math.min(1, Math.log10(1 + count) / 2) + 0.2 * Math.min(1, Math.log10(1 + p.likes) / 3) + 0.15 * Math.exp(-ageDays / 90)
}

export const PLAN_BEST_RANK = { proplus: 1, pro: 11, basic: 21 }

export function rankProjects(projects, limit = 50) {
  const sorted = [...projects].sort((a, b) => score(b) - score(a))
  const ranked = []
  for (const tier of [['proplus'], ['proplus', 'pro'], ['proplus', 'pro', 'basic']]) {
    const cap = tier.length === 1 ? 10 : tier.length === 2 ? 20 : limit
    for (const p of sorted) {
      if (ranked.length >= cap) break
      if (tier.includes(p.ownerPlan) && !ranked.includes(p)) ranked.push(p)
    }
  }
  return ranked.slice(0, limit).map((p, i) => ({ ...p, rank: i + 1, score: score(p) }))
}
