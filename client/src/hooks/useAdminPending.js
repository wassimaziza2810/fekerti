import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { roomService } from '../services/roomService'

/** Number of items waiting in the Verification Room (admin only), refreshed on every page change. */
export function useAdminPending() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (user?.role !== 'admin') return
    let live = true
    roomService.counts().then((c) => live && setCount(c.total), () => {})
    return () => {
      live = false
    }
  }, [user?.role, pathname])
  return user?.role === 'admin' ? count : 0
}
