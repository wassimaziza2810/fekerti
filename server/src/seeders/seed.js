import 'dotenv/config'
import bcrypt from 'bcrypt'
import { sequelize } from '../config/db.js'
import User from '../models/User.js'

// Emails match client/src/data (ownerEmail / investor email) so demo users see their dummy projects and portfolio.
const DEMO = [
  { fullName: 'Admin Fekrti', email: 'admin@fekrti.tn', role: 'admin', isVerified: true, governorate: 'tunis' },
  { fullName: 'Amira Ben Salah', email: 'owner.basic@fekrti.tn', role: 'owner', subscriptionPlan: 'basic', governorate: 'sfax', phone: '+216 22 345 678' },
  { fullName: 'Youssef Trabelsi', email: 'owner.pro@fekrti.tn', role: 'owner', subscriptionPlan: 'pro', isVerified: true, governorate: 'tunis', phone: '+216 98 112 233', acceptedRulesAt: new Date('2026-03-02') },
  { fullName: 'Salma Jebali', email: 'owner.proplus@fekrti.tn', role: 'owner', subscriptionPlan: 'proplus', isVerified: true, governorate: 'sousse', phone: '+216 55 908 761', acceptedRulesAt: new Date('2025-11-14') },
  { fullName: 'Karim Mansour', email: 'investor.one@fekrti.tn', role: 'investor', isVerified: true, governorate: 'tunis', phone: '+216 20 400 500' },
  { fullName: 'Leila Haddad', email: 'investor.two@fekrti.tn', role: 'investor', governorate: 'nabeul', preferredLanguage: 'ar' },
]

if (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_DEMO_PASSWORD) {
  console.error('Set SEED_ADMIN_PASSWORD and SEED_DEMO_PASSWORD before seeding.')
  process.exit(1)
}

await sequelize.sync()
const adminHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 12)
const demoHash = await bcrypt.hash(process.env.SEED_DEMO_PASSWORD, 12)
for (const u of DEMO) {
  const passwordHash = u.role === 'admin' ? adminHash : demoHash
  const [user, created] = await User.findOrCreate({ where: { email: u.email }, defaults: { ...u, passwordHash } })
  if (!created) await user.update({ ...u, passwordHash })
  console.log(`${created ? 'created' : 'updated'} ${u.role.padEnd(8)} ${u.email}`)
}
await sequelize.close()
