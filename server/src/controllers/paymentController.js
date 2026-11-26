// Payments (plans, project fee) with demo cards, refunds, and investments (funding = confirmed by both sides).
import { ApiError } from '../middlewares/index.js'
import { sequelize, Payment, Project, User, Interest, Investment } from '../models/index.js'
import crypto from 'node:crypto'
import { charge } from '../services/cardService.js'
import { PLAN_PRICES, PLAN_DAYS, projectFee, PLAN_DISCOUNT, FEE_RATE, feeMinMillimes } from '../services/pricing.js'
import { moveProject } from '../services/workflow.js'
import { audit, notify, track } from '../services/record.js'

const view = (p) => ({ id: p.id, purpose: p.purpose, amount: p.amount, currency: p.currency, status: p.status, plan: p.plan, projectId: p.projectId, refundOf: p.refundOf, createdAt: p.createdAt, updatedAt: p.updatedAt })

export const pricing = (_req, res) => res.json({ plans: PLAN_PRICES, discounts: PLAN_DISCOUNT, feeRate: FEE_RATE, feeMin: feeMinMillimes(), fundingWindowDays: Number(process.env.FUNDING_WINDOW_DAYS) || 90, provider: 'demo-card' })

/** Start a checkout. The amount is always computed here, never taken from the client. */
export async function create(req, res) {
  const { purpose, plan, projectId } = req.body
  const me = req.user
  let amount
  let project = null
  if (purpose === 'plan') {
    if (me.role !== 'owner') throw new ApiError(403, 'FORBIDDEN')
    if (!PLAN_PRICES[plan]) throw new ApiError(422, 'VALIDATION_ERROR', { plan: 'plan' })
    amount = PLAN_PRICES[plan]
  } else {
    project = await Project.findByPk(projectId)
    if (!project || project.ownerId !== me.id) throw new ApiError(404, 'NOT_FOUND')
    if (project.status !== 'draft') throw new ApiError(409, 'ALREADY_PAID')
    if (await Payment.findOne({ where: { projectId: project.id, purpose: 'projectFee', status: 'success' } })) throw new ApiError(409, 'ALREADY_PAID')
    amount = projectFee(project.amountNeeded, me.subscriptionPlan).total
  }
  const payment = await Payment.create({ userId: me.id, purpose, amount, status: 'pending', plan: purpose === 'plan' ? plan : null, projectId: project?.id || null })
  await payment.update({ provider: 'demo-card', providerPaymentId: `demo_${crypto.randomBytes(8).toString('hex')}` })
  await audit(me.id, 'payment.created', 'payment', payment.id, { purpose, amount })
  res.status(201).json({ payment: view(payment), link: `/payments/checkout?pid=${payment.id}` })
}

/** Apply a verified result once (row lock + status check), then the effect: plan upgrade or project submitted. */
async function finalize(paymentId, result) {
  return sequelize.transaction(async (transaction) => {
    const p = await Payment.findByPk(paymentId, { transaction, lock: transaction.LOCK.UPDATE })
    if (p.status !== 'pending' || result.state === 'pending') return p
    if (result.state !== 'success' || Number(result.amount) !== p.amount) {
      await p.update({ status: 'failed', rawVerify: result.raw }, { transaction })
      await audit(p.userId, 'payment.failed', 'payment', p.id, { amountSeen: result.amount }, { transaction })
      return p
    }
    await p.update({ status: 'success', rawVerify: result.raw }, { transaction })
    await audit(p.userId, 'payment.success', 'payment', p.id, { purpose: p.purpose, amount: p.amount }, { transaction })
    const user = await User.findByPk(p.userId, { transaction })
    if (p.purpose === 'plan') {
      const from = user.planExpiresAt && new Date(user.planExpiresAt) > new Date() && user.subscriptionPlan === p.plan ? new Date(user.planExpiresAt) : new Date()
      await user.update({ subscriptionPlan: p.plan, planExpiresAt: new Date(from.getTime() + PLAN_DAYS * 86400000) }, { transaction })
      await notify(user.id, 'planChanged', { meta: { plan: p.plan } }, { transaction })
    } else if (p.purpose === 'projectFee') {
      const project = await Project.findByPk(p.projectId, { transaction })
      if (project?.status === 'draft') await moveProject(project, 'submitted', { actor: user, transaction })
    }
    return p
  }).then((p) => {
    if (p.status === 'success') track('payment_success', p.userId, { purpose: p.purpose, amount: p.amount })
    if (p.status === 'success' && p.purpose === 'projectFee') track('project_submitted', p.userId)
    return p
  })
}

/** Payment status for the return page (the effect was already applied when the card was charged). */
export async function verifyOne(req, res) {
  const p = await Payment.findByPk(req.params.id)
  if (!p || p.userId !== req.user.id) throw new ApiError(404, 'NOT_FOUND')
  res.json({ payment: view(p), user: await User.findByPk(req.user.id) })
}

/**
 * Demo card checkout: test card numbers only (see services/cardService.js). Card data is never stored —
 * only the brand and last 4 digits. The server decides the amount and applies the effect once.
 */
export async function payWithCard(req, res) {
  const p = await Payment.findByPk(req.params.id)
  if (!p || p.userId !== req.user.id) throw new ApiError(404, 'NOT_FOUND')
  if (p.status !== 'pending') throw new ApiError(409, 'ALREADY_PAID')
  const result = charge(req.body)
  if (!result.ok) throw new ApiError(422, 'VALIDATION_ERROR', result.fields)
  const done = await finalize(p.id, { state: result.state, amount: p.amount, raw: { card: result.card } })
  res.json({ payment: view(done), user: await User.findByPk(req.user.id) })
}

export async function mine(req, res) {
  const rows = await Payment.findAll({ where: { userId: req.user.id }, order: [['id', 'DESC']] })
  const projects = await Project.findAll({ where: { id: rows.map((r) => r.projectId).filter(Boolean) }, attributes: ['id', 'name'], raw: true })
  res.json({ payments: rows.map((r) => ({ ...view(r), projectName: projects.find((x) => x.id === r.projectId)?.name || null })) })
}

// ---- admin: payments and manual 50% refunds ----
export async function adminList(req, res) {
  const where = req.query.status ? { status: req.query.status } : {}
  const rows = await Payment.findAll({ where, order: [['id', 'DESC']], limit: 200, include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'email'] }] })
  const projects = await Project.findAll({ where: { id: rows.map((r) => r.projectId).filter(Boolean) }, attributes: ['id', 'name'], raw: true })
  res.json({ payments: rows.map((r) => ({ ...view(r), providerPaymentId: r.providerPaymentId, user: r.user && { id: r.user.id, name: r.user.fullName, email: r.user.email }, projectName: projects.find((x) => x.id === r.projectId)?.name || null })) })
}

export async function markRefunded(req, res) {
  await sequelize.transaction(async (transaction) => {
    const refund = await Payment.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!refund || refund.purpose !== 'refund' || refund.status !== 'refund_due') throw new ApiError(409, 'INVALID_TRANSITION')
    await refund.update({ status: 'refunded', rawVerify: { ...(refund.rawVerify || {}), settledBy: req.user.id, note: req.body.note || null } }, { transaction })
    await Payment.update({ status: 'partially_refunded' }, { where: { id: refund.refundOf }, transaction })
    await audit(req.user.id, 'refund.done', 'payment', refund.id, { amount: refund.amount, note: req.body.note || null }, { transaction })
    await notify(refund.userId, 'refundDone', { projectId: refund.projectId, meta: { amount: refund.amount } }, { transaction })
  })
  res.json({ ok: true })
}

// ---- investments: recorded by the investor, confirmed by the owner; funding counts only when both confirm ----
const investmentView = (i, projects, users) => ({ id: i.id, projectId: i.projectId, projectName: projects.find((p) => p.id === i.projectId)?.name, investorId: i.investorId, investorName: users.find((u) => u.id === i.investorId)?.fullName, amount: i.amount, date: i.date, confirmedByOwner: i.confirmedByOwner, confirmedByInvestor: i.confirmedByInvestor })

export async function myInvestments(req, res) {
  const where = req.user.role === 'investor' ? { investorId: req.user.id } : { '$project.ownerId$': req.user.id }
  const rows = await Investment.findAll({ where, include: [{ model: Project, as: 'project', attributes: [] }], order: [['date', 'DESC']] })
  const projects = await Project.findAll({ where: { id: rows.map((r) => r.projectId) }, attributes: ['id', 'name'], raw: true })
  const users = await User.findAll({ where: { id: rows.map((r) => r.investorId) }, attributes: ['id', 'fullName'], raw: true })
  res.json({ investments: rows.map((i) => investmentView(i, projects, users)) })
}

export async function recordInvestment(req, res) {
  const { projectId, amount, date } = req.body
  const project = await Project.findByPk(projectId)
  if (!project || project.status !== 'approved') throw new ApiError(404, 'NOT_FOUND')
  const accepted = await Interest.findOne({ where: { projectId, investorId: req.user.id, status: 'accepted' } })
  if (!accepted) throw new ApiError(403, 'INTEREST_NOT_ACCEPTED')
  const inv = await Investment.create({ projectId, investorId: req.user.id, amount, date, confirmedByInvestor: true, confirmedByOwner: false })
  await audit(req.user.id, 'investment.recorded', 'project', projectId, { investmentId: inv.id, amount })
  await notify(project.ownerId, 'investmentRecorded', { projectId, actor: req.user.fullName, meta: { amount } })
  res.status(201).json({ investment: investmentView(inv, [project], [req.user]) })
}

export async function confirmInvestment(req, res) {
  const inv = await Investment.findByPk(req.params.id)
  const project = inv && (await Project.findByPk(inv.projectId))
  if (!inv || project.ownerId !== req.user.id) throw new ApiError(404, 'NOT_FOUND')
  if (inv.confirmedByOwner) return res.json({ ok: true })
  await inv.update({ confirmedByOwner: true })
  await audit(req.user.id, 'investment.confirmed', 'project', project.id, { investmentId: inv.id, amount: inv.amount })
  await notify(inv.investorId, 'investmentConfirmed', { projectId: project.id, actor: req.user.fullName, meta: { amount: inv.amount } })
  track('investment_confirmed', req.user.id, { sector: project.sector, amount: inv.amount })
  res.json({ ok: true })
}
