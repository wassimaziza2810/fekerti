const { id, ts, user, project, ref, table } = require('../config/migrationHelpers.cjs')

module.exports = table('payments', (S) => ({
  id: id(S),
  userId: user(S, { onDelete: 'RESTRICT' }), // accounting keeps payments: users are anonymized, never hard-deleted
  purpose: { type: S.STRING(20), allowNull: false }, // plan | projectFee | refund
  amount: { type: S.INTEGER.UNSIGNED, allowNull: false }, // millimes
  currency: { type: S.STRING(3), allowNull: false, defaultValue: 'TND' },
  provider: { type: S.STRING(20), allowNull: false, defaultValue: 'flouci' },
  providerPaymentId: { type: S.STRING(100), unique: true },
  status: { type: S.STRING(20), allowNull: false, defaultValue: 'pending' }, // pending | success | failed | refunded | partially_refunded | refund_due
  projectId: project(S, { allowNull: true, onDelete: 'SET NULL' }),
  plan: S.STRING(10),
  refundOf: ref(S, 'payments', { allowNull: true, onDelete: 'SET NULL' }),
  rawVerify: S.JSON,
  ...ts(S),
}))
