const { id, ts, user, project, table } = require('../config/migrationHelpers.cjs')

module.exports = table('likes', (S) => ({ id: id(S), projectId: project(S), userId: user(S), ...ts(S) }), [[['projectId', 'userId'], { unique: true }]])
