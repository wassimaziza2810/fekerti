const { ts, user, table } = require('../config/migrationHelpers.cjs')

module.exports = table(
  'projects',
  (S) => ({
    id: { type: S.STRING(24), primaryKey: true },
    ownerId: user(S),
    name: { type: S.STRING(120), allowNull: false },
    tagline: S.JSON,
    pitch: S.JSON,
    problem: S.JSON,
    solution: S.JSON,
    useOfFunds: S.JSON,
    sector: { type: S.STRING(30), allowNull: false },
    governorate: { type: S.STRING(30), allowNull: false },
    stage: { type: S.STRING(30), allowNull: false },
    amountNeeded: { type: S.INTEGER.UNSIGNED, allowNull: false },
    rne: S.STRING(8),
    status: { type: S.STRING(20), allowNull: false, defaultValue: 'pending' },
    rejectionReason: S.JSON,
    team: S.JSON,
    logo: S.JSON,
    documents: S.JSON,
    logoDataUrl: S.TEXT('medium'),
    likesBase: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 }, // likes from before v3
    seedRatings: S.JSON, // historical rating histogram from before v3
    publishedAt: S.DATE,
    fundingDeadline: S.DATE,
    ...ts(S),
  }),
  [[['status']]],
)
