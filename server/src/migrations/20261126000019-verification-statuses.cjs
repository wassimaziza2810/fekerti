// v3 phase 4: users get a verification status; projects move to the brief's state machine.
//   users:    unverified | pending | changes_requested | verified | rejected  (isVerified stays = status 'verified')
//   projects: draft -> submitted -> in_review -> changes_requested <-> submitted -> approved | rejected (+ unfunded)
module.exports = {
  async up(qi, S) {
    await qi.addColumn('users', 'verificationStatus', { type: S.STRING(20), allowNull: false, defaultValue: 'unverified' })
    await qi.sequelize.query("UPDATE users SET verificationStatus = 'verified' WHERE isVerified = 1")
    await qi.sequelize.query("UPDATE projects SET status = 'approved' WHERE status = 'active'")
    await qi.sequelize.query("UPDATE projects SET status = 'in_review' WHERE status = 'pending'")
  },
  async down(qi) {
    await qi.sequelize.query("UPDATE projects SET status = 'active' WHERE status = 'approved'")
    await qi.sequelize.query("UPDATE projects SET status = 'pending' WHERE status IN ('submitted', 'in_review', 'changes_requested', 'draft')")
    await qi.removeColumn('users', 'verificationStatus')
  },
}
