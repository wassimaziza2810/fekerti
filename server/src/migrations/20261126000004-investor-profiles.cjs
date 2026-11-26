const { ts, user, ref, table } = require('../config/migrationHelpers.cjs')

// One row per investor user; the investor id used everywhere is the user id.
module.exports = table('investor_profiles', (S) => ({
  userId: { ...user(S), primaryKey: true },
  kind: { type: S.STRING(12), allowNull: false, defaultValue: 'individual' }, // individual | company
  companyId: ref(S, 'companies', { allowNull: true, onDelete: 'SET NULL' }),
  organization: S.STRING(160),
  title: S.JSON,
  ticketMin: S.INTEGER.UNSIGNED,
  ticketMax: S.INTEGER.UNSIGNED,
  sectors: S.JSON,
  regions: S.JSON,
  bio: S.JSON,
  deals: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  isActive: { type: S.BOOLEAN, allowNull: false, defaultValue: true },
  fameScore: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  joinedAt: S.DATEONLY,
  ...ts(S),
}))
