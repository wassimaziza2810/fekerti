import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { userService } from '../../services/userService'

/** PlanCards onSelect: save the plan on the real API, refresh the user, explain that payment is coming soon. */
export function usePlanSelect(onSaved) {
  const { t } = useTranslation()
  const { updateUser } = useAuth()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const select = async (subscriptionPlan) => {
    setBusy(true)
    try {
      const user = await userService.updateMe({ subscriptionPlan })
      updateUser(user)
      toast(`${t('owner.plan.saved', { plan: t(`ui.plans.${subscriptionPlan}.name`) })} ${t('owner.plan.paymentSoon')}`, 'success')
      onSaved?.(user)
    } catch (err) {
      toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
    } finally {
      setBusy(false)
    }
  }
  return { select, busy }
}
