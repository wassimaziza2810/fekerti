// localStorage holds only UI state now: the launch draft (no files) and preferences, keyed fekrti:<userId>:<bucket>.
// Business data (projects, interests, messages, ratings, notifications) lives in MySQL behind the API.
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => (localStorage.setItem(key, JSON.stringify(value)), value)

export const currentUser = () => read('fekrti:user', null)
const userKey = (bucket) => `fekrti:${currentUser()?.id ?? 'guest'}:${bucket}`

export const store = {
  user: (bucket, fallback) => read(userKey(bucket), fallback),
  setUser: (bucket, value) => write(userKey(bucket), value),
  removeUser: (bucket) => localStorage.removeItem(userKey(bucket)),
}

/** Short-lived promise cache per token, so one page does not fetch the same list several times. */
export function cached(fetcher, ttl = 4000) {
  let entry = null
  const get = () => {
    const token = localStorage.getItem('fekrti:token')
    if (!entry || entry.token !== token || Date.now() - entry.at > ttl) {
      entry = { token, at: Date.now(), promise: fetcher().catch((err) => ((entry = null), Promise.reject(err))) }
    }
    return entry.promise
  }
  get.clear = () => (entry = null)
  return get
}

/** 404 -> null, other errors propagate. */
export const orNull = (err) => (err.code === 'NOT_FOUND' ? null : Promise.reject(err))

// v2 kept business data in this browser; it now lives in MySQL, so drop the old copies once.
for (const key of Object.keys(localStorage)) {
  if (/^fekrti:(shared:|[^:]+:(likes|ratings|readAt|notificationsReadAt)$)/.test(key)) localStorage.removeItem(key)
}
