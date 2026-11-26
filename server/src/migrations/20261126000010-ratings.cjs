const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'ratings',
  (S) => ({
    id: id(S),
    projectId: project(S),
    investorId: user(S),
    stars: { type: S.TINYINT.UNSIGNED, allowNull: false },
    comment: S.JSON, // a string, or {fr,en,ar} for seeded feedback
    status: { type: S.STRING(12), allowNull: false, defaultValue: 'pending' }, // pending | approved | rejected
    rejectionReason: S.TEXT,
    moderatedBy: S.INTEGER.UNSIGNED,
    moderatedAt: S.DATE,
    ...ts(S),
  }),
  [[['projectId', 'investorId'], { unique: true }]],
)
