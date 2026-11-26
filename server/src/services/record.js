// Side-effect helpers: notifications to users, the append-only audit log, and product analytics events.
import { Notification, AuditLog, Event } from '../models/index.js'

export const notify = (userId, type, { projectId = null, actor = 'Fekrti', stars = null, meta = null } = {}, options) =>
  Notification.create({ userId, type, projectId, actor, stars, meta }, options)

export const audit = (actorId, action, subjectType, subjectId, meta = null, options) =>
  AuditLog.create({ actorId: actorId ?? null, action, subjectType, subjectId: String(subjectId), meta, at: new Date() }, options)

// Never put personal data in props: names, emails and messages stay out of analytics.
export const track = (name, userId = null, props = null) => Event.create({ name, userId, props, at: new Date() }).catch((err) => console.error('track', err.message))
