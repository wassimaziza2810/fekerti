// Admin market insights (brief v3 §8). Small aggregates computed in JS: fine for the current volume.
// ponytail: in-memory aggregation over whole tables; move to SQL GROUP BY / a reporting table past ~100k rows.
import { Op } from 'sequelize'
import { User, Project, Interest, Investment, Payment, AuditLog } from '../models/index.js'

const WEEK = 7 * 86400000
const HEARD = ['social', 'friend', 'university', 'event', 'search', 'other']
const count = (list, key) => list.reduce((m, x) => ((m[key(x)] = (m[key(x)] || 0) + 1), m), {})
const ranked = (obj) => Object.entries(obj).map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value)
const weekStart = (d) => {
  const x = new Date(d)
  x.setUTCHours(0, 0, 0, 0)
  x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)) // Monday
  return x.toISOString().slice(0, 10)
}

export async function insights(_req, res) {
  const since = new Date(Date.now() - 12 * WEEK)
  const [users, projects, interests, investments, payments, decisions] = await Promise.all([
    User.findAll({ where: { role: ['owner', 'investor'], deletedAt: null }, attributes: ['role', 'createdAt', 'heardFrom'], raw: true }),
    Project.findAll({ where: { status: { [Op.notIn]: ['draft', 'withdrawn'] } }, attributes: ['id', 'sector', 'governorate', 'status'], raw: true }),
    Interest.findAll({ attributes: ['projectId', 'status'], raw: true }),
    Investment.findAll({ where: { confirmedByOwner: true, confirmedByInvestor: true }, attributes: ['projectId'], raw: true }),
    Payment.findAll({ where: { status: ['success', 'partially_refunded', 'refunded'] }, attributes: ['purpose', 'amount', 'status', 'createdAt'], raw: true }),
    AuditLog.findAll({ where: { action: ['project.submitted', 'project.approved', 'project.changes_requested', 'project.rejected'] }, attributes: ['action', 'subjectId', 'at'], order: [['id', 'ASC']], raw: true }),
  ])

  // 1. Sign-ups per week (last 12 weeks) by role
  const weeks = Array.from({ length: 12 }, (_, i) => weekStart(Date.now() - (11 - i) * WEEK))
  const signups = weeks.map((week) => ({ week, owner: 0, investor: 0 }))
  for (const u of users) {
    if (new Date(u.createdAt) < since) continue
    const row = signups.find((r) => r.week === weekStart(u.createdAt))
    if (row) row[u.role] += 1
  }

  // 2-3. Projects by sector and governorate
  const bySector = ranked(count(projects, (p) => p.sector))
  const byGovernorate = ranked(count(projects, (p) => p.governorate))

  // 4. Funnel: submitted -> approved -> interest -> accepted -> funded (distinct projects)
  const ids = (list) => new Set(list.map((x) => x.projectId))
  const withInterest = ids(interests)
  const withAccepted = ids(interests.filter((i) => i.status === 'accepted'))
  const funded = ids(investments)
  const funnel = [
    { id: 'submitted', value: projects.length },
    { id: 'approved', value: projects.filter((p) => ['approved', 'unfunded'].includes(p.status)).length },
    { id: 'interest', value: projects.filter((p) => withInterest.has(p.id)).length },
    { id: 'accepted', value: projects.filter((p) => withAccepted.has(p.id)).length },
    { id: 'funded', value: projects.filter((p) => funded.has(p.id)).length },
  ]

  // 5. Sectors investors express interest in
  const sectorOf = Object.fromEntries(projects.map((p) => [p.id, p.sector]))
  const interestSectors = ranked(count(interests.filter((i) => sectorOf[i.projectId]), (i) => sectorOf[i.projectId]))

  // 6. Where users heard about Fekrti
  const heard = HEARD.map((id) => ({ id, value: users.filter((u) => u.heardFrom === id).length }))
  const heardUnknown = users.filter((u) => !u.heardFrom).length

  // 7. Average review time: submission -> first admin decision, per project
  const submittedAt = {}
  const hours = []
  for (const d of decisions) {
    if (d.action === 'project.submitted') submittedAt[d.subjectId] = d.at
    else if (submittedAt[d.subjectId]) {
      hours.push((new Date(d.at) - new Date(submittedAt[d.subjectId])) / 3600000)
      delete submittedAt[d.subjectId]
    }
  }
  const avgReviewHours = hours.length ? hours.reduce((s, h) => s + h, 0) / hours.length : null

  // 8. Revenue (millimes): fees and plans, minus 50% refunds paid back
  const revenue = { projectFee: 0, plan: 0, refunded: 0 }
  for (const p of payments) {
    if (p.purpose === 'refund') revenue.refunded += p.status === 'refunded' ? p.amount : 0
    else revenue[p.purpose] = (revenue[p.purpose] || 0) + p.amount
  }
  revenue.net = revenue.projectFee + revenue.plan - revenue.refunded

  res.json({ generatedAt: new Date().toISOString(), signups, bySector, byGovernorate, funnel, interestSectors, heard, heardUnknown, reviews: { avgHours: avgReviewHours, count: hours.length }, revenue })
}
