import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Check, Loader2, Sprout } from 'lucide-react'
import { AuthShell, FormAlert, PasswordInput, ruleText } from '../../components/auth/AuthShell'
import { usePageTitle } from '../../components/public/shared'
import { PlanBadge } from '../../components/Plans'
import { authService, homeFor } from '../../services/authService'
import { referenceData } from '../../services/projectService'
import { pick } from '../../services/format'
import { LANGS } from '../../i18n'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+?[\d\s]{8,15}$/ // same rule as the API

export default function SignupForm({ role = 'owner' }) {
  const { t, i18n } = useTranslation()
  const { signIn } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [formError, setFormError] = useState(null)
  const owner = role === 'owner'
  usePageTitle(t(owner ? 'pages.signupOwner.title' : 'pages.signupInvestor.title'))

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { fullName: '', email: '', password: '', phone: '', governorate: '', preferredLanguage: LANGS.includes(i18n.language) ? i18n.language : 'fr', terms: false },
  })

  const onSubmit = async ({ terms: _terms, phone, ...values }) => {
    setFormError(null)
    try {
      const user = await authService.register({ ...values, heardFrom: values.heardFrom || undefined, phone: phone.trim() || undefined, role })
      signIn(user)
      toast(t('auth.form.welcome', { name: user.fullName.split(' ')[0] }), 'success')
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      Object.entries(err.fields || {}).forEach(([field, code]) => setError(field, { type: 'server', message: code }))
      setFormError(t(`errors.${err.code}`, { defaultValue: t('errors.SERVER_ERROR') }))
    }
  }

  const err = (name) => ruleText(t, errors[name]?.message)
  const field = (name) => ({ id: `su-${name}`, 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': errors[name] ? `su-${name}-err` : undefined })
  const fieldError = (name) => (errors[name] ? <p id={`su-${name}-err`} className="field-error">{err(name)}</p> : null)

  const aside = (
    <>
      <p className={`text-2xl font-semibold ${owner ? 'text-navy-900' : 'text-white'}`}>{t(`auth.role.${role}.title`)}</p>
      <p className={`mt-2 ${owner ? 'text-ink-700' : 'text-navy-200'}`}>{t(`auth.role.${role}.text`)}</p>
      <ul className="mt-6 space-y-3 text-sm">
        {['p1', 'p2', 'p3'].map((k) => (
          <li key={k} className="flex items-start gap-2.5">
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${owner ? 'text-terracotta-600' : 'text-emerald-400'}`} aria-hidden />
            {t(`auth.role.${role}.${k}`)}
          </li>
        ))}
      </ul>
      <p className={`mt-8 text-sm ${owner ? 'text-ink-700' : 'text-navy-200'}`}>
        {t(owner ? 'auth.form.switchToInvestor' : 'auth.form.switchToOwner')}{' '}
        <Link to={owner ? '/signup/investor' : '/signup/owner'} className={`font-semibold underline underline-offset-4 ${owner ? 'text-navy-700' : 'text-emerald-300'}`}>{t('auth.form.switchLink')}</Link>
      </p>
    </>
  )

  return (
    <AuthShell world={role} title={t(owner ? 'auth.form.titleOwner' : 'auth.form.titleInvestor')} lead={t(owner ? 'auth.form.leadOwner' : 'auth.form.leadInvestor')} aside={aside}>
      <FormAlert title={t('auth.form.errorTitle')}>{formError}</FormAlert>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="su-fullName" className="label">{t('auth.form.fullName')}</label>
          <input {...field('fullName')} autoComplete="name" placeholder={t('auth.form.fullNamePh')} className={`input ${errors.fullName ? 'input-error' : ''}`}
            {...register('fullName', { validate: (v) => (v.trim().length === 0 ? 'required' : v.trim().length < 2 || v.trim().length > 120 ? 'fullNameLength' : true) })} />
          {fieldError('fullName')}
        </div>

        <div>
          <label htmlFor="su-email" className="label">{t('auth.form.email')}</label>
          <input {...field('email')} type="email" autoComplete="email" inputMode="email" placeholder={t('auth.form.emailPh')} className={`input ${errors.email ? 'input-error' : ''}`}
            {...register('email', { required: 'required', pattern: { value: EMAIL, message: 'email' } })} />
          {fieldError('email')}
        </div>

        <div>
          <label htmlFor="su-password" className="label">{t('auth.form.password')}</label>
          <PasswordInput id="su-password" autoComplete="new-password" invalid={!!errors.password} aria-describedby={errors.password ? 'su-password-err' : 'su-password-hint'}
            {...register('password', { required: 'required', validate: (v) => (v.length < 8 || v.length > 72 ? 'passwordLength' : !/\d/.test(v) ? 'passwordDigit' : true) })} />
          {errors.password ? fieldError('password') : <p id="su-password-hint" className="mt-1.5 text-sm text-ink-600">{t('auth.form.passwordHint')}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="su-phone" className="label">{t('auth.form.phone')} <span className="font-normal text-ink-500">({t('auth.form.optional')})</span></label>
            <input {...field('phone')} type="tel" dir="ltr" autoComplete="tel" inputMode="tel" placeholder={t('auth.form.phonePh')} className={`input text-start ${errors.phone ? 'input-error' : ''}`}
              aria-describedby={errors.phone ? 'su-phone-err' : 'su-phone-hint'}
              {...register('phone', { validate: (v) => !v.trim() || PHONE.test(v.trim()) || 'phoneFormat' })} />
            {errors.phone ? fieldError('phone') : <p id="su-phone-hint" className="mt-1.5 text-sm text-ink-600">{t('auth.form.phoneHint')}</p>}
          </div>
          <div>
            <label htmlFor="su-governorate" className="label">{t('auth.form.governorate')}</label>
            <select {...field('governorate')} className={`input ${errors.governorate ? 'input-error' : ''}`} {...register('governorate', { required: 'governorate' })}>
              <option value="">{t('auth.form.governoratePh')}</option>
              {referenceData.GOVERNORATES.map((g) => <option key={g.id} value={g.id}>{pick(g.label)}</option>)}
            </select>
            {fieldError('governorate')}
          </div>
        </div>

        <div>
          <label htmlFor="su-preferredLanguage" className="label">{t('auth.form.language')}</label>
          <select id="su-preferredLanguage" className="input" {...register('preferredLanguage')}>
            {LANGS.map((l) => <option key={l} value={l}>{t(`lang.${l}`)}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="su-heardFrom" className="label">{t('auth.heardFrom.label')} <span className="font-normal text-ink-500">({t('auth.form.optional')})</span></label>
          <select id="su-heardFrom" className="input" {...register('heardFrom')}>
            <option value="">{t('auth.heardFrom.none')}</option>
            {['social', 'friend', 'university', 'event', 'search', 'other'].map((k) => <option key={k} value={k}>{t(`auth.heardFrom.options.${k}`)}</option>)}
          </select>
        </div>

        {owner && (
          <div className="flex gap-3 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-sm">
            <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-600" aria-hidden />
            <div>
              <p className="flex flex-wrap items-center gap-2 font-semibold text-navy-900">{t('auth.form.planTitle')} <PlanBadge plan="basic" /></p>
              <p className="mt-1 text-ink-700">{t('auth.form.planText')}</p>
              <Link to="/pricing" className="mt-1 inline-flex min-h-[44px] items-center font-semibold text-navy-700 underline underline-offset-4">{t('auth.form.planLink')}</Link>
            </div>
          </div>
        )}

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-800">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 rounded border-ink-300 accent-navy-900" aria-invalid={errors.terms ? true : undefined} aria-describedby={errors.terms ? 'su-terms-err' : undefined}
              {...register('terms', { validate: (v) => v || 'terms' })} />
            <span>
              <Trans i18nKey="auth.form.terms" components={[<Link key="t" to="/legal/terms" target="_blank" rel="noreferrer" className="font-semibold text-navy-700 underline underline-offset-4" />]} />
            </span>
          </label>
          {fieldError('terms')}
        </div>

        <button type="submit" disabled={isSubmitting} className={`w-full ${owner ? 'btn-owner' : 'btn-invest'}`}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {isSubmitting ? t('auth.form.submitting') : t(owner ? 'auth.form.submitOwner' : 'auth.form.submitInvestor')}
        </button>
        <p className="text-sm text-ink-600">
          {t('auth.form.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-navy-700 underline-offset-4 hover:underline">{t('auth.form.loginLink')}</Link>
        </p>
      </form>
    </AuthShell>
  )
}
