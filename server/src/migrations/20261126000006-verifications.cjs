const { id, ts, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'verifications',
  (S) => ({
    id: id(S),
    subjectType: { type: S.STRING(20), allowNull: false }, // owner | investor | project | rating
    subjectId: { type: S.STRING(24), allowNull: false },
    status: { type: S.STRING(20), allowNull: false, defaultValue: 'pending' },
    checklist: S.JSON,
    decisionNote: S.TEXT,
    requestedChanges: S.JSON,
    decidedBy: S.INTEGER.UNSIGNED,
    decidedAt: S.DATE,
    ...ts(S),
  }),
  [[['subjectType', 'subjectId']]],
)
