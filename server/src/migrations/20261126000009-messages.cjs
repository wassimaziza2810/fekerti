const { id, ts, ref, table } = require('../config/migrationHelpers.cjs')

module.exports = table('messages', (S) => ({
  id: id(S),
  conversationId: ref(S, 'conversations'),
  from: { type: S.STRING(10), allowNull: false }, // owner | investor | system
  text: { type: S.TEXT, allowNull: false },
  ...ts(S),
}))
