const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'notifications',
  (S) => ({
    id: id(S),
    userId: user(S),
    type: { type: S.STRING(40), allowNull: false },
    projectId: project(S, { allowNull: true, onDelete: 'SET NULL' }),
    actor: S.STRING(120),
    stars: S.TINYINT.UNSIGNED,
    meta: S.JSON,
    readAt: S.DATE,
    ...ts(S),
  }),
  [[['userId', 'createdAt']]],
)
