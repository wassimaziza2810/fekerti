const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'conversations',
  (S) => ({
    id: id(S),
    projectId: project(S),
    investorId: user(S),
    ownerId: user(S),
    ownerReadAt: S.DATE,
    investorReadAt: S.DATE,
    closedAt: S.DATE,
    ...ts(S),
  }),
  [[['projectId', 'investorId'], { unique: true }]],
)
