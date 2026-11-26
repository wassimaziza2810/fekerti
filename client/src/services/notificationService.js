import { INTERESTS, FEEDBACK } from '../data/activity'
import { PROJECTS } from '../data/projects'
import { INVESTORS } from '../data/investors'
import { store, delay, currentUser } from './store'
import { investorIdFor } from './investorService'

// Notification = { id, type, projectId, actor, at }. Text comes from i18n: t(`shared.notifications.types.${type}`, { actor, project }).
// Types: interestReceived, interestAccepted, interestDeclined, newRating, projectApproved, projectRejected, newMessage, welcome, planChanged.
function seeded(user) {
  if (user.role === 'owner') {
    const mine = new Set(PROJECTS.filter((p) => p.ownerEmail === user.email).map((p) => p.id))
    return [
      ...INTERESTS.filter((i) => mine.has(i.projectId)).map((i) => ({ id: `n-${i.id}`, type: 'interestReceived', projectId: i.projectId, actor: INVESTORS.find((x) => x.id === i.investorId)?.name, at: i.at })),
      ...FEEDBACK.filter((f) => mine.has(f.projectId)).slice(0, 4).map((f) => ({ id: `n-${f.id}`, type: 'newRating', projectId: f.projectId, actor: INVESTORS.find((x) => x.id === f.investorId)?.name, at: f.at, stars: f.stars })),
      ...PROJECTS.filter((p) => mine.has(p.id) && p.status !== 'pending').map((p) => ({ id: `n-s-${p.id}`, type: p.status === 'active' ? 'projectApproved' : 'projectRejected', projectId: p.id, actor: 'Fekrti', at: p.createdAt })),
    ]
  }
  if (user.role === 'investor') {
    const me = investorIdFor(user)
    return INTERESTS.filter((i) => i.investorId === me && i.status !== 'pending').map((i) => ({ id: `n-${i.id}`, type: i.status === 'accepted' ? 'interestAccepted' : 'interestDeclined', projectId: i.projectId, actor: PROJECTS.find((p) => p.id === i.projectId)?.ownerName, at: i.at }))
  }
  return []
}

export const notificationService = {
  list() {
    const user = currentUser()
    if (!user) return delay([])
    const me = investorIdFor(user)
    const pushed = store.shared('notifications', []).filter((n) => (user.role === 'owner' ? n.toOwner === user.email : n.toInvestor === me))
    const readAt = store.user('notificationsReadAt', null)
    const welcome = { id: 'n-welcome', type: 'welcome', at: user.createdAt || new Date().toISOString(), actor: 'Fekrti' }
    return delay(
      [...pushed, ...seeded(user), welcome]
        .sort((a, b) => new Date(b.at) - new Date(a.at))
        .map((n) => ({ ...n, project: PROJECTS.find((p) => p.id === n.projectId) || store.shared('launched', []).find((p) => p.id === n.projectId), unread: !readAt || new Date(n.at) > new Date(readAt) })),
    )
  },
  markAllRead: () => delay(store.setUser('notificationsReadAt', new Date().toISOString())),
  push: (n) => store.setShared('notifications', [...store.shared('notifications', []), { id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, at: new Date().toISOString(), ...n }]),
}
