// sequelize-cli config (CommonJS because the CLI requires it). Same env as src/config/db.js.
require('dotenv').config()
const { DB_DIALECT = 'mysql', DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DATABASE_URL } = process.env
const conf = DATABASE_URL
  ? { url: DATABASE_URL, dialect: DB_DIALECT }
  : { dialect: DB_DIALECT, host: DB_HOST, port: DB_PORT ? Number(DB_PORT) : undefined, database: DB_NAME, username: DB_USER, password: DB_PASSWORD }
module.exports = { development: conf, test: conf, production: conf }
