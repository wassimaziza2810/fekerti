import { PROJECTS } from '../data/projects'
import { INVESTORS } from '../data/investors'
import { SECTORS, GOVERNORATES, STAGES } from '../data/reference'
import { store, delay, currentUser } from './store'
import { rankProjects, ratingStats } from './ranking'
import { pick } from './format'

const DEMO_PLANS = { 'owner.basic@fekrti.tn': 'basic', 'owner.pro@fekrti.tn': 'pro', 'owner.proplus@fekrti.tn': 'proplus' }
const HASH_PLANS = ['basic', 'pro', 'proplus']

function ownerPlan(p) {
  const me = currentUser()
  if (me?.email === p.ownerEmail) return me.subscriptionPlan || 'basic'
  return DEMO_PLANS[p.ownerEmail] || HASH_PLANS[Number(p.id.replace(/\D/g, '')) % 3]
}

/** Every project as the app sees it: seed data + launched ones + moderation overrides + this user's like/rating. */
function allProjects() {
  const launched = store.shared('launched', [])
  const moderation = store.shared('moderation', {}) // { [id]: { status, reason, at } }
  const edits = store.shared('edits', {}) // resubmitted fields
  const likes = store.user('likes', [])
  const myRatings = store.user('ratings', {})
  const extraLikes = store.shared('likeCounts', {}) // likes by other local users
  return [...PROJECTS, ...launched].map((base) => {
    const p = { ...base, ...edits[base.id] }
    const mod = moderation[p.id]
    if (mod) Object.assign(p, { status: mod.status, rejectionReason: mod.reason ? { fr: mod.reason, en: mod.reason, ar: mod.reason } : p.rejectionReason })
    const ratings = { ...p.ratings }
    if (myRatings[p.id]) ratings[myRatings[p.id]] = (ratings[myRatings[p.id]] || 0) + 1
    const liked = likes.includes(p.id)
    const stats = ratingStats(ratings)
    return { ...p, ratings, likes: p.likes + (extraLikes[p.id] || 0), liked, myRating: myRatings[p.id] || 0, ratingAvg: stats.average, ratingCount: stats.count, ownerPlan: ownerPlan(p) }
  })
}

function matches(p, { sector, q, place }) {
  if (sector && p.sector !== sector) return false
  if (place && p.governorate !== place) return false
  if (q) {
    const needle = q.trim().toLowerCase()
    const hay = [p.name, pick(p.tagline), pick(p.pitch), p.ownerName, ...Object.values(p.tagline || {})].join(' ').toLowerCase()
    if (!hay.includes(needle)) return false
  }
  return true
}

export const referenceData = { SECTORS, GOVERNORATES, STAGES }
export const sectorById = (id) => SECTORS.find((s) => s.id === id)
export const governorateById = (id) => GOVERNORATES.find((g) => g.id === id)

export const projectService = {
  /** Ranked active projects (Top 10 / Top 50), optionally filtered. */
  getTop: (limit = 10, filters = {}) => delay(rankProjects(allProjects().filter((p) => p.status === 'active' && matches(p, filters)), limit)),
  search: (filters = {}) => delay(allProjects().filter((p) => p.status === 'active' && matches(p, filters))),
  getById: (id) => delay(allProjects().find((p) => p.id === id) || null),
  listAll: () => delay(allProjects()),
  byOwner: (email) => delay(allProjects().filter((p) => p.ownerEmail === email)),
  /** Projects in the owner's sectors from other owners. Only public fields are needed by the UI (logo, name, sector). */
  similarTo: (email, limit = 8) =>
    delay(
      (() => {
        const all = allProjects()
        const mySectors = new Set(all.filter((p) => p.ownerEmail === email).map((p) => p.sector))
        const others = all.filter((p) => p.ownerEmail !== email && p.status === 'active')
        return [...others.filter((p) => mySectors.has(p.sector)), ...others.filter((p) => !mySectors.has(p.sector))].slice(0, limit)
      })(),
    ),
  stats: () =>
    delay(
      (() => {
        const all = allProjects()
        return { launched: all.filter((p) => p.status === 'active').length, raised: all.reduce((s, p) => s + p.amountRaised, 0), activeInvestors: INVESTORS.filter((i) => i.isActive).length }
      })(),
    ),

  toggleLike(id) {
    const likes = store.user('likes', [])
    const next = likes.includes(id) ? likes.filter((x) => x !== id) : [...likes, id]
    store.setUser('likes', next)
    return delay(next.includes(id), 120)
  },

  favorites: () =>
    delay(
      (() => {
        const all = allProjects()
        return { liked: all.filter((p) => p.liked), rated: all.filter((p) => p.myRating).sort((a, b) => b.myRating - a.myRating) }
      })(),
    ),

  /** Launch pad: the new project starts as pending. Identity files never leave the browser. */
  launch(draft) {
    const me = currentUser()
    const launched = store.shared('launched', [])
    const id = `u${Date.now().toString(36)}`
    const text = (v) => ({ fr: v, en: v, ar: v })
    const project = {
      id,
      name: draft.name,
      tagline: text(draft.tagline || draft.pitch.slice(0, 60)),
      pitch: text(draft.pitch),
      problem: text(draft.problem),
      solution: text(draft.solution),
      useOfFunds: text(draft.useOfFunds),
      sector: draft.sector,
      governorate: draft.governorate,
      stage: draft.stage,
      amountNeeded: Number(draft.amountNeeded),
      amountRaised: 0,
      rne: draft.rne,
      status: 'pending',
      rejectionReason: null,
      ownerEmail: me.email,
      ownerName: me.fullName,
      team: [{ name: me.fullName, role: text('Fondateur·rice') }, ...(draft.team || []).filter((m) => m.name).map((m) => ({ name: m.name, role: text(m.role) }))],
      createdAt: new Date().toISOString(),
      likes: 0,
      ratings: {},
      investments: [],
      logo: { shape: 'spark', tone: 'terracotta' },
      logoDataUrl: draft.logoDataUrl || null,
      documents: [{ name: 'Business plan.pdf', size: '—' }],
    }
    store.setShared('launched', [...launched, project])
    return delay(project, 400)
  },

  /** Rejected -> edit & resubmit: back to pending with the edited fields. */
  resubmit(id, patch) {
    const edits = store.shared('edits', {})
    const text = (v) => (typeof v === 'string' ? { fr: v, en: v, ar: v } : v)
    store.setShared('edits', { ...edits, [id]: { ...edits[id], ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, ['pitch', 'problem', 'solution', 'tagline', 'useOfFunds'].includes(k) ? text(v) : v])) } })
    const moderation = store.shared('moderation', {})
    store.setShared('moderation', { ...moderation, [id]: { status: 'pending', reason: null, at: new Date().toISOString() } })
    return delay(true, 300)
  },

  // Launch pad autosave (per user). Identity images are kept as data URLs only in this browser.
  getDraft: () => store.user('launchDraft', null),
  saveDraft: (draft) => store.setUser('launchDraft', draft),
  clearDraft: () => localStorage.removeItem(`fekrti:${currentUser()?.id}:launchDraft`),

  report(projectId, reason, details) {
    const me = currentUser()
    store.setShared('reports', [...store.shared('reports', []), { id: `r${Date.now().toString(36)}`, projectId, reason, details: { fr: details, en: details, ar: details }, reporterName: me?.fullName, at: new Date().toISOString(), status: 'open' }])
    return delay(true)
  },
}
