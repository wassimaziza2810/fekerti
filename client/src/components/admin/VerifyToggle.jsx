import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Undo2 } from 'lucide-react'
import { adminService } from '../../services/userService'
import { useToast } from '../../context/ToastContext'

/** "Vérifier" / undo for one user via the real API. onChange(updatedUser). */
export default function VerifyToggle({ user, onChange, size = 'md' }) {
  const { t } = useTranslation()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  if (user.role === 'admin') return null

  async function toggle(e) {
    e.stopPropagation()
    setBusy(true)
    try {
      const next = await adminService.verifyUser(user.id, !user.isVerified)
      onChange(next)
      toast(t(next.isVerified ? 'admin.users.verifiedToast' : 'admin.users.unverifiedToast', { name: next.fullName }), next.isVerified ? 'success' : 'info')
    } catch (err) {
      toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
    } finally {
      setBusy(false)
    }
  }

  const pad = size === 'sm' ? '!px-3.5' : ''
  return user.isVerified ? (
    <button type="button" onClick={toggle} disabled={busy} className={`btn-ghost text-ink-700 ${pad}`} aria-label={t('admin.users.unverifyFor', { name: user.fullName })}>
      <Undo2 className="h-4 w-4 flip-x" aria-hidden />
      {t('admin.users.unverify')}
    </button>
  ) : (
    <button type="button" onClick={toggle} disabled={busy} className={`btn-invest ${pad}`} aria-label={t('admin.users.verifyFor', { name: user.fullName })}>
      <BadgeCheck className="h-4 w-4" aria-hidden />
      {t('admin.users.verify')}
    </button>
  )
}
