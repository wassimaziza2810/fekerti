import { REPORTS } from '../data/activity'
import { PROJECTS } from '../data/projects'
import { store, delay } from './store'
import { projectService } from './projectService'
import { notificationService } from './notificationService'

export const adminDataService = {
  /** Approve -> active; reject requires a reason (validated in the UI and here). */
  moderate(projectId, status, reason = '') {
    if (status === 'rejected' && !reason.trim()) return Promise.reject(Object.assign(new Error('REASON_REQUIRED'), { code: 'REASON_REQUIRED' }))
    store.setShared('moderation', { ...store.shared('moderation', {}), [projectId]: { status, reason: reason.trim() || null, at: new Date().toISOString() } })
    return projectService.getById(projectId).then((p) => {
      notificationService.push({ type: status === 'active' ? 'projectApproved' : 'projectRejected', toOwner: p?.ownerEmail, projectId, actor: 'Fekrti' })
      return p
    })
  },

  reports() {
    const status = store.shared('reportStatus', {})
    return delay([...REPORTS, ...store.shared('reports', [])].map((r) => ({ ...r, status: status[r.id] || r.status, project: PROJECTS.find((p) => p.id === r.projectId) || store.shared('launched', []).find((p) => p.id === r.projectId) })).sort((a, b) => new Date(b.at) - new Date(a.at)))
  },
  /** dismiss | resolved (suspend) | hidden */
  setReportStatus: (id, status) => delay(store.setShared('reportStatus', { ...store.shared('reportStatus', {}), [id]: status })),
}
