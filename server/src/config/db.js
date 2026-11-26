import 'dotenv/config'
import { Sequelize } from 'sequelize'

const { DB_DIALECT = 'mysql', DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DATABASE_URL } = process.env
const options = { dialect: DB_DIALECT, logging: false }

// Hosted (Railway): one DATABASE_URL, e.g. ${{MySQL.MYSQL_URL}}. Local: the DB_* variables.
// Dialect comes from .env, so PostgreSQL works by setting DB_DIALECT=postgres (and installing `pg`).
export const sequelize = DATABASE_URL
  ? new Sequelize(DATABASE_URL, options)
  : new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, { ...options, host: DB_HOST, port: DB_PORT ? Number(DB_PORT) : undefined })

export const GOVERNORATES = [
  'ariana', 'beja', 'benarous', 'bizerte', 'gabes', 'gafsa', 'jendouba', 'kairouan', 'kasserine', 'kebili', 'kef', 'mahdia',
  'manouba', 'medenine', 'monastir', 'nabeul', 'sfax', 'sidibouzid', 'siliana', 'sousse', 'tataouine', 'tozeur', 'tunis', 'zaghouan',
]
export const ROLES = ['owner', 'investor', 'admin']
export const LANGUAGES = ['fr', 'en', 'ar']
export const PLANS = ['basic', 'pro', 'proplus']
