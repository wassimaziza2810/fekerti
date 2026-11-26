// 50% refund of the project fee when the admin rejects a project or its funding window ends unfunded (brief v3 §7.3).
// We record a `refund_due` payment row (the demo provider moves no money); the admin pays it back and marks it refunded.
import { Payment } from '../models/index.js'
import { audit, notify } from './record.js'

export async function createRefundDue(project, reason, { transaction } = {}) {
  const fee = await Payment.findOne({ where: { projectId: project.id, purpose: 'projectFee', status: 'success' }, transaction })
  if (!fee) return null
  const existing = await Payment.findOne({ where: { refundOf: fee.id }, transaction })
  if (existing) return existing
  const refund = await Payment.create({ userId: fee.userId, purpose: 'refund', amount: Math.round(fee.amount / 2), currency: fee.currency, provider: fee.provider, status: 'refund_due', projectId: project.id, refundOf: fee.id, rawVerify: { reason } }, { transaction })
  await audit(null, 'refund.due', 'project', project.id, { paymentId: fee.id, refundId: refund.id, amount: refund.amount, reason }, { transaction })
  await notify(project.ownerId, 'refundDue', { projectId: project.id, meta: { amount: refund.amount } }, { transaction })
  return refund
}
