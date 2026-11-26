import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, Minus, Sparkles } from 'lucide-react'
import { PLANS } from '../services/planService'
import { formatTND } from '../services/format'

const FINISH = {
  basic: 'bg-sand-200 text-sand-900',
  pro: 'bg-emerald-600 text-white',
  proplus: 'bg-navy-900 text-white ring-1 ring-gold-400',
}

/** Plan badge finishes: Basic = sand, Pro = emerald, Pro+ = navy with a gold edge and a khatam star. */
export function PlanBadge({ plan = 'basic', className = '' }) {
  const { t } = useTranslation()
  return (
    <span className={`pill ${FINISH[plan]} ${className}`}>
      {plan === 'proplus' && (
        <svg viewBox="-4 -4 8 8" className="h-3 w-3 fill-gold-400" aria-hidden="true">
          <rect x="-2.6" y="-2.6" width="5.2" height="5.2" />
          <rect x="-2.6" y="-2.6" width="5.2" height="5.2" transform="rotate(45)" />
        </svg>
      )}
      {t(`ui.plans.${plan}.name`)}
    </span>
  )
}

const FEATURES = [
  ['discount', (p, t) => t('ui.plans.features.discount', { value: p.discount })],
  ['ranking', (p, t) => t('ui.plans.features.ranking', { value: p.topRank })],
  ['newsletter'],
  ['priorityReview'], // the Verified badge comes only from the admin's identity check, never from a plan
  ['noAds'],
  ['offers'],
]

/**
 * The 3 subscription cards, shared by /pricing, the owner home and the Atelier.
 * currentPlan highlights the user's plan; onSelect(planId) turns buttons into "Upgrade" actions.
 */
export default function PlanCards({ currentPlan, onSelect, busy }) {
  const { t } = useTranslation()
  const order = PLANS.map((p) => p.id)
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-3 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
      {PLANS.map((plan) => {
        const current = plan.id === currentPlan
        const lower = currentPlan && order.indexOf(plan.id) < order.indexOf(currentPlan)
        return (
          <article data-tilt
            key={plan.id}
            className={`relative flex w-[82%] shrink-0 snap-center flex-col rounded-3xl border p-6 sm:w-[60%] md:w-auto ${
              plan.id === 'proplus' ? 'border-gold-400 bg-navy-900 text-white on-dark' : current ? 'border-emerald-500 bg-white ring-2 ring-emerald-500' : 'border-ink-100 bg-white'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-terracotta-600 px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t('ui.plans.popular')}
              </span>
            )}
            <div className="flex items-center justify-between gap-2">
              <PlanBadge plan={plan.id} />
              {current && <span className={`text-xs font-semibold ${plan.id === 'proplus' ? 'text-gold-300' : 'text-emerald-700'}`}>{t('ui.plans.current')}</span>}
            </div>
            <p className={`mt-4 text-sm ${plan.id === 'proplus' ? 'text-navy-200' : 'text-ink-600'}`}>{t(`ui.plans.${plan.id}.pitch`)}</p>
            <p className="mt-4 flex items-baseline gap-1">
              <span className={`text-4xl font-bold tabular-nums ${plan.id === 'proplus' ? 'text-white' : 'text-navy-900'}`}>{plan.price ? formatTND(plan.price) : t('ui.plans.free')}</span>
              {plan.price > 0 && <span className={`text-sm ${plan.id === 'proplus' ? 'text-navy-200' : 'text-ink-600'}`}>{t('ui.plans.month')}</span>}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {FEATURES.map(([key, render]) => {
                const on = render ? true : plan[key]
                return (
                  <li key={key} className={`flex items-start gap-2.5 ${on ? '' : plan.id === 'proplus' ? 'text-navy-300' : 'text-ink-400'}`}>
                    {on ? <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.id === 'proplus' ? 'text-emerald-300' : 'text-emerald-600'}`} aria-hidden /> : <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
                    <span>
                      {render ? render(plan, t) : t(`ui.plans.features.${key}`)}
                      {!on && <span className="sr-only"> — {t('ui.plans.notIncluded')}</span>}
                    </span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-6">
              {onSelect ? (
                <button
                  type="button"
                  disabled={current || lower || busy}
                  onClick={() => onSelect(plan.id)}
                  className={`w-full ${current ? 'btn-outline' : plan.id === 'proplus' ? 'btn bg-gold-400 text-navy-950 hover:bg-gold-300' : 'btn-owner'}`}
                >
                  {current ? t('ui.plans.current') : lower ? t('ui.plans.included') : t('ui.plans.upgrade')}
                </button>
              ) : (
                <Link to="/signup/owner" className={`w-full ${plan.id === 'proplus' ? 'btn bg-gold-400 text-navy-950 hover:bg-gold-300' : plan.popular ? 'btn-owner' : 'btn-outline'}`}>
                  {t('ui.plans.choose')}
                </Link>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
