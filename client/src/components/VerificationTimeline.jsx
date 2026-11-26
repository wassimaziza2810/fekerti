import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Check, CircleAlert, CircleX, Clock, FileUp, UserRound } from 'lucide-react'
import { formatDate } from '../services/format'

/**
 * Where the owner/investor stands in the admin verification (brief v3 §3.1):
 * account -> documents sent -> review -> verified | changes requested | rejected.
 * `data` comes from verificationService.myVerification().
 */
export default function VerificationTimeline({ data, showCta = true }) {
  const { t } = useTranslation()
  if (!data) return null
  const { status, decision, timeline = [] } = data
  const at = (action) => [...timeline].reverse().find((e) => e.action === action)?.at
  const sent = at('identity.submitted')
  const outcome = ['verified', 'changes_requested', 'rejected'].includes(status) ? status : null
  const OUTCOME = {
    verified: [BadgeCheck, 'bg-emerald-600 text-white'],
    changes_requested: [CircleAlert, 'bg-gold-400 text-navy-950'],
    rejected: [CircleX, 'bg-terracotta-600 text-white'],
  }
  const steps = [
    { key: 'created', Icon: UserRound, done: true, date: at('account.created') },
    { key: 'submitted', Icon: FileUp, done: Boolean(sent) && status !== 'unverified', current: status === 'unverified', date: sent },
    { key: 'review', Icon: Clock, done: Boolean(outcome), current: status === 'pending' },
    outcome
      ? { key: outcome, Icon: OUTCOME[outcome][0], tone: OUTCOME[outcome][1], done: outcome === 'verified', current: outcome !== 'verified', date: at(`verification.${outcome}`) }
      : { key: 'verified', Icon: BadgeCheck, done: false },
  ]

  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-4 sm:gap-2" aria-label={t('shared.verify.timelineTitle')}>
        {steps.map((s, i) => (
          <li key={s.key} aria-current={s.current ? 'step' : undefined} className="relative flex items-start gap-3 sm:flex-col">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                s.tone && (s.current || s.done) ? s.tone : s.done ? 'bg-emerald-100 text-emerald-800' : s.current ? 'bg-navy-900 text-white' : 'bg-ink-100 text-ink-500'
              }`}
            >
              {s.done && !s.tone ? <Check className="h-5 w-5" aria-hidden /> : <s.Icon className="h-5 w-5" aria-hidden />}
            </span>
            {i < steps.length - 1 && <span aria-hidden="true" className={`absolute start-12 top-5 hidden h-0.5 w-[calc(100%-3.5rem)] sm:block ${s.done ? 'bg-emerald-400' : 'bg-ink-100'}`} />}
            <span className="min-w-0">
              <span className={`block text-sm font-semibold ${s.current || s.done ? 'text-navy-900' : 'text-ink-600'}`}>{t(`shared.verify.steps.${s.key}`)}</span>
              <span className="block text-xs text-ink-600">{s.date ? formatDate(s.date) : t(`shared.verify.stepText.${s.key}`)}</span>
            </span>
          </li>
        ))}
      </ol>

      {(status === 'changes_requested' || status === 'rejected') && decision && (
        <div className={`mt-4 rounded-2xl p-4 text-sm ${status === 'rejected' ? 'bg-terracotta-50 text-terracotta-900' : 'bg-gold-50 text-sand-900 ring-1 ring-gold-200'}`} role="status">
          {decision.note && <p className="font-medium">{t('shared.verify.decisionNote', { note: decision.note })}</p>}
          {status === 'changes_requested' && decision.requestedChanges?.length > 0 && (
            <p className="mt-1">
              {t('shared.verify.toFix')}: {decision.requestedChanges.map((f) => t(`shared.verify.fields.${f}`)).join(', ')}
            </p>
          )}
        </div>
      )}

      {showCta && status !== 'verified' && status !== 'pending' && (
        <Link to="/settings/verification" className="btn-primary mt-4">
          {t(status === 'changes_requested' ? 'shared.verify.fixCta' : status === 'rejected' ? 'shared.verify.restartCta' : 'shared.verify.startCta')}
        </Link>
      )}
    </div>
  )
}
