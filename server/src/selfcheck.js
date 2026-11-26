// Self-check for the money rules that are hard to reach by hand: `npm run selfcheck` (uses the local DB, leaves it as it was
// except one test payment row per run). Checks: fee maths, webhook signature, unfunded job + 50% refund_due.
import 'dotenv/config'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { projectFee } from './services/pricing.js'
import { validSignature } from './services/flouciService.js'
import { sequelize, Project, Payment, Investment } from './models/index.js'
import { markUnfunded } from './jobs.js'

// Fee: max(25 TND, amount × 0.01%) − plan discount, in millimes.
assert.equal(projectFee(400000, 'basic').total, 36000)
assert.equal(projectFee(100000, 'pro').total, 20000) // 10 TND < 25 TND minimum -> 25 TND - 20%
assert.equal(projectFee(10000000, 'proplus').total, 700000) // 1000 TND - 30%

// Webhook signature (HMAC-SHA256 of "<t>.<raw body>" with the private key, 5-minute window).
process.env.FLOUCI_PRIVATE_KEY = 'test-private-key'
const body = Buffer.from(JSON.stringify({ payment_id: 'abc', event: 'payment.succeeded' }))
const t = Math.floor(Date.now() / 1000)
const sig = (ts, b = body) => `t=${ts},v1=${crypto.createHmac('sha256', 'test-private-key').update(`${ts}.`).update(b).digest('hex')}`
assert.equal(validSignature(sig(t), body), true)
assert.equal(validSignature(sig(t), Buffer.from('{"payment_id":"evil"}')), false)
assert.equal(validSignature(sig(t - 600), body), false)
assert.equal(validSignature('t=1,v1=zz', body), false)

// Unfunded job: an approved project past its deadline with no confirmed investment -> unfunded + refund_due (50%).
let p = null
for (const candidate of await Project.findAll({ where: { status: 'approved' } })) {
  if (!(await Investment.count({ where: { projectId: candidate.id, confirmedByOwner: true, confirmedByInvestor: true } }))) {
    p = candidate
    break
  }
}
if (p) {
  const fee = await Payment.create({ userId: p.ownerId, purpose: 'projectFee', amount: 40000, status: 'success', projectId: p.id, providerPaymentId: `selfcheck_${Date.now()}` })
  await p.update({ fundingDeadline: new Date(Date.now() - 86400000) })
  await markUnfunded()
  await p.reload()
  assert.equal(p.status, 'unfunded')
  const refund = await Payment.findOne({ where: { refundOf: fee.id } })
  assert.equal(refund.status, 'refund_due')
  assert.equal(refund.amount, 20000)
  console.log(`unfunded job ok on ${p.id} (re-run the seed to restore it)`)
} else console.log("skipped unfunded check: every approved project is funded")
console.log('selfcheck ok')
await sequelize.close()
