import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FlaskConical } from 'lucide-react'
import { paymentService, tnd } from '../../services/paymentService'
import { formatTND } from '../../services/format'
import { usePageTitle } from '../../components/public/shared'

/** Dev-only stand-in for the Flouci checkout (FLOUCI_MODE=mock on the server). No real money moves here. */
export default function MockCheckout() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const pid = params.get('pid')
  const [payment, setPayment] = useState(null)
  const [busy, setBusy] = useState(false)
  usePageTitle(t('ui.payment.mockTitle'))

  useEffect(() => {
    paymentService.mine().then((list) => setPayment(list.find((p) => String(p.id) === pid) || null), () => {})
  }, [pid])

  const finish = async (outcome) => {
    setBusy(true)
    const { redirect } = await paymentService.mockComplete(pid, outcome)
    window.location.assign(redirect)
  }

  return (
    <div className="container-page max-w-md py-12">
      <p className="flex items-center gap-2 rounded-xl bg-gold-100 px-4 py-3 text-sm font-semibold text-sand-900" role="note">
        <FlaskConical className="h-4 w-4 shrink-0" aria-hidden />
        {t('ui.payment.mockBanner')}
      </p>
      <section className="card mt-4 p-6">
        <h1 className="text-2xl">{t('ui.payment.mockTitle')}</h1>
        <p className="mt-2 text-ink-600">{payment ? t(`ui.payment.purpose.${payment.purpose}`, { plan: payment.plan && t(`ui.plans.${payment.plan}.name`), project: payment.projectName }) : '…'}</p>
        <p className="mt-4 text-4xl font-bold tabular-nums text-navy-900">{payment ? formatTND(tnd(payment.amount), { decimals: 3 }) : '—'}</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button type="button" disabled={busy || payment?.status !== 'pending'} onClick={() => finish('success')} className="btn-invest">{t('ui.payment.mockPay')}</button>
          <button type="button" disabled={busy || payment?.status !== 'pending'} onClick={() => finish('cancel')} className="btn-outline">{t('ui.payment.mockCancel')}</button>
        </div>
      </section>
    </div>
  )
}
