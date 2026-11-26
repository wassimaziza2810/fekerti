import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { ApiError } from '../middlewares/index.js'

export const sign = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })

export async function register(req, res) {
  const { fullName, email, password, role, phone, governorate, preferredLanguage, acceptRules } = req.body
  if (await User.findOne({ where: { email } })) throw new ApiError(409, 'EMAIL_TAKEN')
  const user = await User.create({
    fullName,
    email,
    role, // validator only allows owner | investor; admins come from the seed
    phone,
    governorate,
    preferredLanguage,
    passwordHash: await bcrypt.hash(password, 12),
    acceptedRulesAt: acceptRules ? new Date() : null,
  })
  res.status(201).json({ token: sign(user), user })
}

export async function login(req, res) {
  const user = await User.findOne({ where: { email: req.body.email } })
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new ApiError(401, 'INVALID_CREDENTIALS')
  res.json({ token: sign(user), user })
}

export const me = (req, res) => res.json({ user: req.user })
