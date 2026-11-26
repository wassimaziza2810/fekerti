import api from './api'

export const userService = {
  updateMe: (patch) => api.patch('/users/me', patch).then((r) => r.data.user),
}

export const adminService = {
  listUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data.users),
  verifyUser: (id, isVerified = true) => api.patch(`/admin/users/${id}/verify`, { isVerified }).then((r) => r.data.user),
}
