import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { sequelize } from './models/index.js'
import routes from './routes/index.js'
import { errorHandler, notFound } from './middlewares/index.js'
import { startJobs } from './jobs.js'
import { webhook } from './controllers/paymentController.js'
import { asyncH } from './middlewares/index.js'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in server/.env')

export const app = express()
app.use(helmet())
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',') }))
// Flouci webhook needs the raw body for its HMAC signature, so it is mounted before the JSON parser.
app.post('/api/payments/webhook', express.raw({ type: 'application/json', limit: '50kb' }), asyncH(webhook))
app.use(express.json({ limit: '1mb' })) // the launch logo arrives as a small data URL and is stored as a public file
// The API root is often opened by mistake instead of the website: say where to go.
app.get(['/', '/api'], (_req, res) => res.json({ name: 'Fekrti API', health: '/api/health', website: 'http://127.0.0.1:5500 (Live Server) or http://localhost:5173 (npm run dev)' }))
app.use('/api', routes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT) || 5000
await sequelize.authenticate()
// Schema = src/migrations (npm run migrate). Never sync().
app.listen(port, () => console.log(`Fekrti API on http://localhost:${port}/api`))
startJobs()
