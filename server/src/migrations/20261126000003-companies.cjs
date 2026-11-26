const { id, ts, user, table } = require('../config/migrationHelpers.cjs')

module.exports = table('companies', (S) => ({
  id: id(S),
  ownerUserId: user(S),
  legalName: { type: S.STRING(160), allowNull: false },
  legalForm: { type: S.STRING(20), allowNull: false }, // sarl | suarl | sa | snc | sole | other
  rne: { type: S.STRING(8), allowNull: false, unique: true }, // one RNE, one company
  matriculeFiscal: S.STRING(20),
  address: S.STRING(255),
  governorate: S.STRING(30),
  creationDate: S.DATEONLY,
  managerName: S.STRING(120),
  activity: S.STRING(160),
  rneStatus: { type: S.STRING(20), allowNull: false, defaultValue: 'not_checked' },
  rneNote: S.TEXT,
  rneCheckedAt: S.DATE,
  rneCheckedBy: S.INTEGER.UNSIGNED,
  ...ts(S),
}))
