const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

// Funding counts only when both sides confirm.
module.exports = table('investments', (S) => ({
  id: id(S),
  projectId: project(S),
  investorId: user(S),
  amount: { type: S.INTEGER.UNSIGNED, allowNull: false }, // TND
  date: { type: S.DATEONLY, allowNull: false },
  confirmedByOwner: { type: S.BOOLEAN, allowNull: false, defaultValue: false },
  confirmedByInvestor: { type: S.BOOLEAN, allowNull: false, defaultValue: false },
  ...ts(S),
}))
