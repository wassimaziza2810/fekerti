import axios from 'axios'

export const TOKEN_KEY = 'fekrti:token'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const code = err.response?.data?.code || (err.response ? 'SERVER_ERROR' : 'NETWORK_ERROR')
    // AuthContext listens and handles toast + redirect, so pages never deal with expiry.
    if (['TOKEN_EXPIRED', 'INVALID_TOKEN', 'UNAUTHORIZED'].includes(code)) window.dispatchEvent(new Event('fekrti:session-expired'))
    return Promise.reject(Object.assign(err, { code, fields: err.response?.data?.fields }))
  },
)

export default api
