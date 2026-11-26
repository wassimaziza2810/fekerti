const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table('reports', (S) => ({
  id: id(S),
  projectId: project(S),
  reporterId: user(S, { allowNull: true, onDelete: 'SET NULL' }),
  reporterName: S.STRING(120),
  reason: { type: S.STRING(30), allowNull: false },
  details: S.JSON,
  status: { type: S.STRING(12), allowNull: false, defaultValue: 'open' },
  ...ts(S),
}))
