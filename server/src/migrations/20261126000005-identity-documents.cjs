const { id, ts, user, table } = require('../config/migrationHelpers.cjs')

module.exports = table('identity_documents', (S) => ({
  id: id(S),
  userId: user(S),
  type: { type: S.STRING(10), allowNull: false }, // cin | passport
  documentNumber: S.STRING(30),
  fullNameOnId: S.STRING(120),
  birthDate: S.DATEONLY,
  expiryDate: S.DATEONLY,
  files: S.JSON, // private storage keys: admin eyes only
  status: { type: S.STRING(20), allowNull: false, defaultValue: 'pending' },
  reviewedBy: S.INTEGER.UNSIGNED,
  reviewedAt: S.DATE,
  purgeAfter: S.DATE,
  ...ts(S),
}))
