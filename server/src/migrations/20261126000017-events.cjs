const { table } = require('../config/migrationHelpers.cjs')

// Product analytics for /admin/insights. Key moments only, no personal data in props.
module.exports = table(
  'events',
  (S) => ({
    id: { type: S.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: S.STRING(40), allowNull: false },
    userId: S.INTEGER.UNSIGNED,
    props: S.JSON,
    at: { type: S.DATE, allowNull: false },
  }),
  [[['name', 'at']]],
)
