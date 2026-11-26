import { useTranslation } from 'react-i18next'
import { RotateCcw } from 'lucide-react'
import { feeFor, FUNDING_WINDOW_DAYS } from '../services/planService'
import { formatTND } from '../services/format'

const money = (n) => formatTND(n, { decimals: 3 })

/** Receipt-style fee breakdown (design-system/fekrti/pages/payments.md): amount × 0.01% (min) − plan discount = to pay. */
export default function FeeReceipt({ amount, plan = 'basic', dark = false, showRefund = true }) {
  const { t } = useTranslation()
  const f = feeFor(amount, plan)
  const muted = dark ? 'text-navy-200' : 'text-ink-600'
  return (
    <div>
      <dl className="space-y-1.5 text-sm tabular-nums">
        <div className="flex justify-between gap-3"><dt className={muted}>{t('ui.fee.amount')}</dt><dd>{formatTND(f.amount)}</dd></div>
        <div className="flex justify-between gap-3">
          <dt className={muted}>{t('ui.fee.rate', { min: formatTND(f.min) })}</dt>
          <dd>{money(f.base)}</dd>
        </div>
        {f.usesMin && <p className={`text-xs ${muted}`}>{t('ui.fee.minApplied', { byRate: money(f.byRate) })}</p>}
        <div className="flex justify-between gap-3"><dt className={muted}>{t('ui.fee.discount', { plan: t(`ui.plans.${plan}.name`), value: f.discount })}</dt><dd className={dark ? 'text-emerald-300' : 'text-emerald-700'}>−{money(f.discountAmount)}</dd></div>
        <div className={`flex justify-between gap-3 border-t pt-2 text-base font-semibold ${dark ? 'border-navy-700' : 'border-ink-100'}`}>
          <dt>{t('ui.fee.total')}</dt>
          <dd className={`text-2xl ${dark ? 'text-gold-300' : 'text-navy-900'}`}>{money(f.total)}</dd>
        </div>
      </dl>
      {showRefund && (
        <p className={`mt-3 flex items-start gap-2 text-xs ${muted}`}>
          <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {t('ui.fee.refundRule', { days: FUNDING_WINDOW_DAYS })}
        </p>
      )}
    </div>
  )
}
