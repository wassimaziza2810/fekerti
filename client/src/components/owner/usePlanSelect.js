import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useToast } from '../../context/ToastContext'
import { paymentService } from '../../services/paymentService'

/** PlanCards onSelect: start the Flouci checkout for Pro / Pro+. The plan changes only after the payment is verified. */
export function usePlanSelect() {
  const { t } = useTranslation()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const select = async (plan) => {
    if (plan === 'basic') return
    setBusy(true)
    try {
      await paymentService.payPlan(plan) // leaves the page for the checkout
    } catch (err) {
      toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
      setBusy(false)
    }
  }
  return { select, busy }
}
