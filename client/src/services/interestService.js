import { INTERESTS, CONVERSATIONS } from '../data/activity'
import { INVESTORS } from '../data/investors'
import { PROJECTS } from '../data/projects'
import { store, delay, currentUser } from './store'
import { investorIdFor } from './investorService'
import { notificationService } from './notificationService'

const projectOf = (id) => PROJECTS.find((p) => p.id === id) || store.shared('launched', []).find((p) => p.id === id)

function allInterests() {
  const status = store.shared('interestStatus', {})
  return [...INTERESTS, ...store.shared('interests', [])].map((i) => ({ ...i, status: status[i.id] || i.status, investor: INVESTORS.find((x) => x.id === i.investorId) || i.investor, project: projectOf(i.projectId) }))
}

function allConversations() {
  const extra = store.shared('conversations', [])
  const sent = store.shared('messages', {}) // { [conversationId]: [message] }
  return [...CONVERSATIONS, ...extra].map((c) => ({ ...c, messages: [...c.messages, ...(sent[c.id] || [])], project: projectOf(c.projectId), investor: INVESTORS.find((x) => x.id === c.investorId) || c.investor }))
}

const isMine = (c, user) => (user.role === 'owner' ? c.ownerEmail === user.email : c.investorId === investorIdFor(user))

export const interestService = {
  forOwner: (email) => delay(allInterests().filter((i) => i.project?.ownerEmail === email).sort((a, b) => new Date(b.at) - new Date(a.at))),

  /** Investor: status of their interest in a project ('none' | 'pending' | 'accepted' | 'declined'). */
  statusFor(projectId) {
    const me = investorIdFor(currentUser())
    return allInterests().find((i) => i.projectId === projectId && i.investorId === me)?.status || 'none'
  },

  express(projectId, message = '') {
    const user = currentUser()
    const investorId = investorIdFor(user)
    const investor = INVESTORS.find((x) => x.id === investorId) || { id: investorId, name: user.fullName, organization: '' }
    const interest = { id: `x${Date.now().toString(36)}`, projectId, investorId, investor, message: { fr: message, en: message, ar: message }, at: new Date().toISOString(), status: 'pending' }
    store.setShared('interests', [...store.shared('interests', []), interest])
    notificationService.push({ type: 'interestReceived', toOwner: projectOf(projectId)?.ownerEmail, projectId, actor: investor.name })
    return delay(interest)
  },

  /** Accept unlocks the documents and opens a conversation; decline sends a polite notification. */
  respond(interest, accept) {
    store.setShared('interestStatus', { ...store.shared('interestStatus', {}), [interest.id]: accept ? 'accepted' : 'declined' })
    let conversationId = null
    if (accept) {
      const existing = allConversations().find((c) => c.projectId === interest.projectId && c.investorId === interest.investorId)
      conversationId = existing?.id
      if (!existing) {
        conversationId = `k${Date.now().toString(36)}`
        const owner = currentUser()
        store.setShared('conversations', [...store.shared('conversations', []), { id: conversationId, projectId: interest.projectId, investorId: interest.investorId, investor: interest.investor, ownerEmail: owner.email, ownerName: owner.fullName, messages: [] }])
      }
    }
    notificationService.push({ type: accept ? 'interestAccepted' : 'interestDeclined', toInvestor: interest.investorId, projectId: interest.projectId, actor: currentUser()?.fullName })
    return delay({ conversationId })
  },

  /** Message room unlocks when the user has at least one accepted interest. */
  hasAccepted(user) {
    return allInterests().some((i) => i.status === 'accepted' && (user.role === 'owner' ? i.project?.ownerEmail === user.email : i.investorId === investorIdFor(user)))
  },
}

export const messageService = {
  list(user) {
    const read = store.user('readAt', {})
    return delay(
      allConversations()
        .filter((c) => isMine(c, user))
        .map((c) => {
          const last = c.messages.at(-1)
          const mineRole = user.role === 'owner' ? 'owner' : 'investor'
          const unread = c.messages.filter((m) => m.from !== mineRole && new Date(m.at) > new Date(read[c.id] || 0)).length
          return { ...c, last, unread }
        })
        .sort((a, b) => new Date(b.last?.at || 0) - new Date(a.last?.at || 0)),
    )
  },
  get(id, user) {
    const c = allConversations().find((x) => x.id === id)
    if (!c || !isMine(c, user)) return delay(null)
    store.setUser('readAt', { ...store.user('readAt', {}), [id]: new Date().toISOString() })
    return delay(c)
  },
  // ponytail: no real-time; a sent message is stored locally and shows on the next read. Swap for websockets later.
  send(id, text, user) {
    const all = store.shared('messages', {})
    const msg = { from: user.role === 'owner' ? 'owner' : 'investor', text, at: new Date().toISOString() }
    store.setShared('messages', { ...all, [id]: [...(all[id] || []), msg] })
    return delay(msg, 120)
  },
}
