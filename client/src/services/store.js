// localStorage persistence for dummy services.
// user(bucket): actions of the logged-in user (likes, ratings, launch draft) -> fekrti:<userId>:<bucket>
// shared(bucket): cross-role state that a real API would hold server-side (interests, conversations, moderation)
//   -> fekrti:shared:<bucket>. ponytail: shared state lives in this browser only; it moves to the API with the services.
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => (localStorage.setItem(key, JSON.stringify(value)), value)

export const currentUser = () => read('fekrti:user', null)

export const store = {
  user: (bucket, fallback) => read(`fekrti:${currentUser()?.id ?? 'guest'}:${bucket}`, fallback),
  setUser: (bucket, value) => write(`fekrti:${currentUser()?.id ?? 'guest'}:${bucket}`, value),
  shared: (bucket, fallback) => read(`fekrti:shared:${bucket}`, fallback),
  setShared: (bucket, value) => write(`fekrti:shared:${bucket}`, value),
}

// Simulated network latency so loading states (skeletons) are real.
export const delay = (value, ms = 220) => new Promise((resolve) => setTimeout(() => resolve(value), ms))
