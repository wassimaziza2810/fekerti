const { table } = require('../config/migrationHelpers.cjs')

// Append-only: no updatedAt, and no route ever updates or deletes a row.
module.exports = table(
  'audit_logs',
  (S) => ({
    id: { type: S.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    actorId: S.INTEGER.UNSIGNED,
    action: { type: S.STRING(60), allowNull: false },
    subjectType: { type: S.STRING(30), allowNull: false },
    subjectId: { type: S.STRING(40), allowNull: false },
    meta: S.JSON,
    at: { type: S.DATE, allowNull: false },
  }),
  [[['subjectType', 'subjectId']]],
)
