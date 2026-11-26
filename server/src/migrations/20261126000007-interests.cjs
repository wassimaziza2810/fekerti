const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'interests',
  (S) => ({
    id: id(S),
    projectId: project(S),
    investorId: user(S),
    message: S.JSON,
    status: { type: S.STRING(12), allowNull: false, defaultValue: 'pending' },
    ...ts(S),
  }),
  [[['projectId', 'investorId'], { unique: true }]],
)
