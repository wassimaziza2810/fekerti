import { useTranslation } from 'react-i18next'
import { Check, Clock, Minus } from 'lucide-react'
import PlanCards, { PlanBadge } from '../../components/Plans'
import { usePageTitle } from '../../components/public/shared'
import { PLANS, LAUNCH_FEE_TND, launchFee, launchBaseFee } from '../../services/planService'
import { formatTND } from '../../services/format'

const ROWS = ['discount', 'ranking', 'newsletter', 'verified', 'noAds', 'offers']

export default function Pricing() {
  const { t } = useTranslation()
  usePageTitle(t('pages.pricing.title'))

  const cell = (plan, key) => {
    if (key === 'discount') return <span className="font-semibold tabular-nums">−{plan.discount}%</span>
    if (key === 'ranking') return <span className="font-semibold tabular-nums">{t('public.pricing.topN', { value: plan.topRank })}</span>
    return plan[key] ? (
      <><Check className="mx-auto h-5 w-5 text-emerald-600" aria-hidden /><span className="sr-only">{t('public.pricing.yes')}</span></>
    ) : (
      <><Minus className="mx-auto h-5 w-5 text-ink-300" aria-hidden /><span className="sr-only">{t('public.pricing.no')}</span></>
    )
  }

  return (
    <>
      <section className="bg-sand-50/40">
        <div className="container-page py-12 md:py-20">
          <h1 className="text-4xl md:text-5xl">{t('pages.pricing.title')}</h1>
          <p className="mt-4 max-w-prose text-lg text-ink-700">{t('public.pricing.lead')}</p>
          <div className="mt-10"><PlanCards /></div>
        </div>
      </section>

      <section className="container-page py-16 md:py-20" aria-labelledby="compare-title">
        <h2 id="compare-title" className="text-3xl">{t('public.pricing.compareTitle')}</h2>
        <div className="relative -mx-4 mt-8 overflow-x-auto px-4 md:mx-0 md:px-0">
          <table aria-labelledby="compare-title" className="w-full min-w-[34rem] border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th scope="col" className="sticky start-0 z-10 border-b border-ink-200 bg-white py-3 pe-4 text-start font-medium text-ink-600">{t('public.pricing.feature')}</th>
                {PLANS.map((p) => <th key={p.id} scope="col" className="border-b border-ink-200 px-3 py-3 text-center"><PlanBadge plan={p.id} /></th>)}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((key) => (
                <tr key={key}>
                  <th scope="row" className="sticky start-0 z-10 border-b border-ink-100 bg-white py-4 pe-4 text-start font-medium text-ink-800">{t(`public.pricing.rows.${key}`)}</th>
                  {PLANS.map((p) => <td key={p.id} className={`border-b border-ink-100 px-3 py-4 text-center text-navy-900 ${p.popular ? 'bg-emerald-50/60' : ''}`}>{cell(p, key)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="container-page pb-16 md:pb-24" aria-labelledby="fee-title">
        <div className="grid gap-8 rounded-[2rem] border border-ink-100 p-6 md:p-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="fee-title" className="text-3xl">{t('public.pricing.fee.title')}</h2>
            <p className="mt-3 text-ink-700">{t('public.pricing.fee.text', { amount: formatTND(LAUNCH_FEE_TND) })}</p>
            <div className="mt-6 flex gap-3 rounded-2xl bg-navy-50 p-4 text-sm" role="note">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-navy-700" aria-hidden />
              <div>
                <p className="font-semibold text-navy-900">{t('public.pricing.fee.soonTitle')}</p>
                <p className="mt-1 text-ink-700">{t('public.pricing.fee.soonText')}</p>
              </div>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {PLANS.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 rounded-2xl bg-sand-50 p-4 lg:flex-row lg:items-center lg:justify-between">
                <PlanBadge plan={p.id} className="self-start lg:self-auto" />
                <div className="lg:text-end">
                  <p className="text-xs text-ink-600">{t('public.pricing.fee.full')} <s className="tabular-nums">{formatTND(launchBaseFee(p.id))}</s> <span className="font-semibold text-emerald-700">−{p.discount}%</span></p>
                  <p className="text-sm text-ink-700">{t('public.pricing.fee.youPay')} <span className="text-2xl font-bold tabular-nums text-navy-900">{formatTND(launchFee(p.id))}</span></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
