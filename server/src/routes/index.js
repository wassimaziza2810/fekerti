import { Router } from 'express'
import { body, param, query } from 'express-validator'
import rateLimit from 'express-rate-limit'
import { asyncH, requireAuth, requireRole, validate } from '../middlewares/index.js'
import { GOVERNORATES, LANGUAGES, PLANS, ROLES } from '../config/db.js'
import * as auth from '../controllers/authController.js'
import * as users from '../controllers/userController.js'
import * as admin from '../controllers/adminController.js'

const router = Router()

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { code: 'TOO_MANY_REQUESTS' } })
const password = (field) => body(field).isString().isLength({ min: 8, max: 72 }).withMessage('passwordLength').matches(/\d/).withMessage('passwordDigit')
const profileFields = [
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }).withMessage('fullNameLength'),
  body('phone').optional({ values: 'falsy' }).trim().matches(/^\+?[\d\s]{8,15}$/).withMessage('phoneFormat'),
  body('governorate').optional().isIn(GOVERNORATES).withMessage('governorate'),
  body('preferredLanguage').optional().isIn(LANGUAGES).withMessage('language'),
  body('avatarUrl').optional({ values: 'falsy' }).isURL().withMessage('url'),
]

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

router.post(
  '/auth/register',
  authLimiter,
  body('email').trim().isEmail().withMessage('email').normalizeEmail({ gmail_remove_dots: false }),
  password('password'),
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('fullNameLength'),
  body('role').isIn(['owner', 'investor']).withMessage('role'),
  ...profileFields,
  validate,
  asyncH(auth.register),
)
router.post('/auth/login', authLimiter, body('email').trim().isEmail().withMessage('email').normalizeEmail({ gmail_remove_dots: false }), body('password').isString().notEmpty().withMessage('required'), validate, asyncH(auth.login))
router.get('/auth/me', requireAuth, auth.me)

router.patch('/users/me', requireAuth, ...profileFields, body('subscriptionPlan').optional().isIn(PLANS).withMessage('plan'), body('acceptRules').optional().isBoolean().toBoolean(), validate, asyncH(users.updateMe))
router.patch('/users/me/password', requireAuth, body('currentPassword').isString().notEmpty().withMessage('required'), password('newPassword'), validate, asyncH(users.changePassword))

router.get('/admin/users', requireAuth, requireRole('admin'), query('role').optional().isIn(ROLES), validate, asyncH(admin.listUsers))
router.get('/admin/users/:id', requireAuth, requireRole('admin'), param('id').isInt(), validate, asyncH(admin.getUser))
router.patch('/admin/users/:id/verify', requireAuth, requireRole('admin'), param('id').isInt(), body('isVerified').optional().isBoolean().toBoolean(), validate, asyncH(admin.verifyUser))

export default router
