// v3 phase 7: "how did you hear about Fekrti?" at sign-up, and account deletion (soft delete, anonymized after 30 days).
module.exports = {
  async up(qi, S) {
    await qi.addColumn('users', 'heardFrom', { type: S.STRING(20) })
    await qi.addColumn('users', 'deletedAt', { type: S.DATE })
    await qi.addColumn('users', 'anonymizeAfter', { type: S.DATE })
  },
  async down(qi) {
    await qi.removeColumn('users', 'anonymizeAfter')
    await qi.removeColumn('users', 'deletedAt')
    await qi.removeColumn('users', 'heardFrom')
  },
}
