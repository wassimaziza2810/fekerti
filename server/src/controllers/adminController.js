import { Op } from 'sequelize'
import User from '../models/User.js'
import { ApiError } from '../middlewares/index.js'

export async function listUsers(req, res) {
  const { role, q } = req.query
  const where = {}
  if (role) where.role = role
  const like = `%${String(q || '').replace(/[\\%_]/g, (c) => '\\' + c)}%` // escape LIKE wildcards
  if (q) where[Op.or] = [{ fullName: { [Op.like]: like } }, { email: { [Op.like]: like } }]
  // shortcut: no pagination, fine for hundreds of users; add limit/offset when the list grows.
  res.json({ users: await User.findAll({ where, order: [['createdAt', 'DESC']] }) })
}

export async function getUser(req, res) {
  const user = await User.findByPk(req.params.id)
  if (!user) throw new ApiError(404, 'NOT_FOUND')
  res.json({ user })
}

export async function verifyUser(req, res) {
  const user = await User.findByPk(req.params.id)
  if (!user) throw new ApiError(404, 'NOT_FOUND')
  await user.update({ isVerified: req.body.isVerified !== false })
  res.json({ user })
}
