import api from './api'
import { invalidateProjects } from './projectService'

export const adminDataService = {
  /** Approve -> active; reject requires a reason (checked in the UI and on the server). */
  moderate(projectId, status, reason = '') {
    if (status === 'rejected' && !reason.trim()) return Promise.reject(Object.assign(new Error('REASON_REQUIRED'), { code: 'REASON_REQUIRED' }))
    return api.patch(`/admin/projects/${encodeURIComponent(projectId)}/status`, { status, reason }).then((r) => (invalidateProjects(), r.data.project))
  },

  reports: () => api.get('/admin/reports').then((r) => r.data.reports),
  /** dismissed | resolved (suspend) | hidden */
  setReportStatus: (id, status) => api.patch(`/admin/reports/${id}`, { status }).then(() => true),
}
