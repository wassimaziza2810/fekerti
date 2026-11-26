import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

/** onClick for "Launch a project" links: without accepted rules, explain why and go to the Charter instead. */
export function useLaunchGate() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { t } = useTranslation()
  return (e) => {
    if (user?.acceptedRulesAt) return
    e.preventDefault()
    toast(t('owner.rulesFirst'), 'info')
    navigate('/owner/profile#charte')
  }
}
