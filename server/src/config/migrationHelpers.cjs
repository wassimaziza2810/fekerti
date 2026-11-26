// Small column helpers shared by the migrations (kept outside src/migrations so the CLI does not run it).
const id = (S) => ({ type: S.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true })
const ts = (S) => ({ createdAt: { type: S.DATE, allowNull: false }, updatedAt: { type: S.DATE, allowNull: false } })
const ref = (S, table, { type = S.INTEGER.UNSIGNED, allowNull = false, onDelete = 'CASCADE' } = {}) => ({
  type, allowNull, references: { model: table, key: 'id' }, onUpdate: 'CASCADE', onDelete,
})
const user = (S, opts) => ref(S, 'users', opts)
const project = (S, opts) => ref(S, 'projects', { type: S.STRING(24), ...opts })

/** Simple table migration: up creates it (+ indexes), down drops it. */
const table = (name, columns, indexes = []) => ({
  async up(qi, S) {
    await qi.createTable(name, columns(S))
    for (const [fields, opts] of indexes) await qi.addIndex(name, fields, opts)
  },
  down: (qi) => qi.dropTable(name),
})

module.exports = { id, ts, ref, user, project, table }
