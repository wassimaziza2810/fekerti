const { id, ts } = require('../config/migrationHelpers.cjs')

const GOV = ['ariana', 'beja', 'benarous', 'bizerte', 'gabes', 'gafsa', 'jendouba', 'kairouan', 'kasserine', 'kebili', 'kef', 'mahdia', 'manouba', 'medenine', 'monastir', 'nabeul', 'sfax', 'sidibouzid', 'siliana', 'sousse', 'tataouine', 'tozeur', 'tunis', 'zaghouan']

// v2 created `users` with sync(): keep the table and its rows when it already exists.
module.exports = {
  async up(qi, S) {
    const tables = (await qi.showAllTables()).map((t) => (typeof t === 'string' ? t : t.tableName))
    if (tables.includes('users')) return
    await qi.createTable('users', {
      id: id(S),
      fullName: { type: S.STRING(120), allowNull: false },
      email: { type: S.STRING(190), allowNull: false, unique: true },
      passwordHash: { type: S.STRING(100), allowNull: false },
      role: { type: S.ENUM('owner', 'investor', 'admin'), allowNull: false },
      phone: S.STRING(30),
      governorate: S.ENUM(...GOV),
      preferredLanguage: { type: S.ENUM('fr', 'en', 'ar'), allowNull: false, defaultValue: 'fr' },
      isVerified: { type: S.BOOLEAN, allowNull: false, defaultValue: false },
      subscriptionPlan: { type: S.ENUM('basic', 'pro', 'proplus'), allowNull: false, defaultValue: 'basic' },
      avatarUrl: S.STRING(500),
      acceptedRulesAt: S.DATE,
      ...ts(S),
    })
  },
  // Never drop users on undo: it holds real accounts.
  async down() {},
}
