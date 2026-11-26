const { id, ts, user, ref } = require('../config/migrationHelpers.cjs')

// v3 phase 3: a project belongs to a company (RNE), logos become public files, RNE conflicts are recorded.
module.exports = {
  async up(qi, S) {
    await qi.addColumn('projects', 'companyId', ref(S, 'companies', { allowNull: true, onDelete: 'SET NULL' }))
    await qi.addColumn('projects', 'logoKey', { type: S.STRING(48) })
    await qi.createTable('rne_conflicts', {
      id: id(S),
      rne: { type: S.STRING(8), allowNull: false },
      attemptedBy: user(S),
      existingCompanyId: ref(S, 'companies', { allowNull: true, onDelete: 'SET NULL' }),
      status: { type: S.STRING(12), allowNull: false, defaultValue: 'open' }, // open | dismissed | resolved
      note: S.TEXT,
      ...ts(S),
    })
  },
  async down(qi) {
    await qi.dropTable('rne_conflicts')
    await qi.removeColumn('projects', 'logoKey')
    await qi.removeColumn('projects', 'companyId')
  },
}
