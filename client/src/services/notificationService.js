import api from './api'

// Notification = { id, type, projectId, project, actor, at, unread, stars? }. Text comes from i18n: t(`shared.notifications.types.${type}`, { actor, project }).
// The server creates them (interests, ratings, moderation, welcome...).
export const notificationService = {
  list: () => api.get('/notifications').then((r) => r.data.notifications),
  markAllRead: () => api.post('/notifications/read-all').then(() => true),
}
