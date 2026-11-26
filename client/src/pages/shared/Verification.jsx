import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { BadgeCheck, Check, Clock, CreditCard, FileImage, Lock, ShieldQuestion, Trash2, Upload, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { PageHead, useTitle } from '../../components/shared/SharedUI'

// ponytail: the "pending" flag lives in this browser only; a real verification request goes to the API later.
const requestKey = (userId) => `fekrti:${userId}:verificationRequested`
const verificationRequest = {
  get: (userId) => {
    try {
      return localStorage.getItem(requestKey(userId))
    } catch {
      return null
    }
  },
  set: (userId) => localStorage.setItem(requestKey(userId), new Date().toISOString()),
}

const STEPS = ['none', 'pending', 'verified']
const MAX_MB = 5

export default function Verification() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const toast = useToast()
  useTitle(t('pages.verification.title'))
  const [requested, setRequested] = useState(() => verificationRequest.get(user.id))
  const status = user.isVerified ? 'verified' : requested ? 'pending' : 'none'
  const current = STEPS.indexOf(status)

  const [docType, setDocType] = useState('cin')
  const [files, setFiles] = useState({})
  const [error, setError] = useState('')
  const slots = docType === 'cin' ? ['front', 'back'] : ['passport']
  const ready = slots.every((s) => files[s])

  function onFile(slot, file) {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError(t('shared.verification.upload.typeError'))
    if (file.size > MAX_MB * 1024 * 1024) return setError(t('shared.verification.upload.sizeError', { max: MAX_MB }))
    setError('')
    const reader = new FileReader()
    reader.onload = () => setFiles((f) => ({ ...f, [slot]: { name: file.name, url: reader.result } }))
    reader.readAsDataURL(file)
  }

  function submit(e) {
    e.preventDefault()
    if (!ready) return setError(t('shared.verification.upload.missing'))
    verificationRequest.set(user.id)
    setRequested(new Date().toISOString())
    setFiles({})
    toast(t('shared.verification.submitted'), 'success')
  }

  return (
    <div className="container-page max-w-3xl py-8 md:py-12">
      <PageHead title={t('pages.verification.title')} text={t('shared.verification.intro')} />

      {/* Status stepper */}
      <ol className="card mt-8 grid gap-4 p-5 sm:grid-cols-3 sm:gap-2 sm:p-6" aria-label={t('shared.verification.stepperLabel')}>
        {STEPS.map((s, i) => {
          const done = i < current
          const here = i === current
          const Icon = s === 'none' ? ShieldQuestion : s === 'pending' ? Clock : BadgeCheck
          return (
            <li key={s} aria-current={here ? 'step' : undefined} className="relative flex items-center gap-3 sm:flex-col sm:items-start">
              <motion.span
                initial={here ? { scale: 0.8 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25 }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${here ? (s === 'verified' ? 'bg-emerald-600 text-white' : 'bg-navy-900 text-white') : done ? 'bg-emerald-100 text-emerald-800' : 'bg-ink-100 text-ink-500'}`}
              >
                {done ? <Check className="h-5 w-5" aria-hidden /> : <Icon className="h-5 w-5" aria-hidden />}
              </motion.span>
              {i < STEPS.length - 1 && <span aria-hidden="true" className={`absolute start-[3.25rem] top-[1.375rem] hidden h-0.5 w-[calc(100%-3.75rem)] sm:block ${done ? 'bg-emerald-500' : 'bg-ink-100'}`} />}
              <span>
                <span className={`block font-semibold ${here ? 'text-navy-900' : 'text-ink-700'}`}>{t(`shared.verification.status.${s}`)}</span>
                <span className="block text-sm text-ink-600">{t(`shared.verification.stepText.${s}`)}</span>
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-5 flex items-start gap-3 rounded-2xl bg-navy-50 p-4 text-sm text-navy-900">
        <Users className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>{t('shared.verification.whoChecks')}</p>
      </div>

      {status === 'verified' && (
        <div className="card mt-5 flex flex-col items-start gap-3 p-6">
          <BadgeCheck className="h-10 w-10 fill-emerald-600 stroke-white" aria-hidden />
          <p className="text-lg font-semibold text-navy-900">{t('shared.verification.verifiedTitle')}</p>
          <p className="text-ink-600">{t('shared.verification.verifiedText')}</p>
          <Link to="/settings" className="btn-outline mt-1">{t('shared.verification.backToSettings')}</Link>
        </div>
      )}

      {status === 'pending' && (
        <div className="card mt-5 flex flex-col items-start gap-3 p-6">
          <Clock className="h-9 w-9 text-navy-800" aria-hidden />
          <p className="text-lg font-semibold text-navy-900">{t('shared.verification.pendingTitle')}</p>
          <p className="text-ink-600">{t('shared.verification.pendingText')}</p>
          <Link to="/settings" className="btn-outline mt-1">{t('shared.verification.backToSettings')}</Link>
        </div>
      )}

      {status === 'none' && (
        <form onSubmit={submit} noValidate className="card mt-5 p-5 sm:p-6">
          <h2 className="text-lg">{t('shared.verification.upload.title')}</h2>
          <fieldset className="mt-4">
            <legend className="label">{t('shared.verification.upload.docType')}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {['cin', 'passport'].map((d) => (
                <label key={d} className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 ${docType === d ? 'border-navy-900 bg-navy-50' : 'border-ink-100 hover:border-navy-300'}`}>
                  <input type="radio" name="docType" value={d} checked={docType === d} onChange={() => (setDocType(d), setFiles({}), setError(''))} className="h-4 w-4 accent-navy-900" />
                  <CreditCard className="h-5 w-5 text-navy-800" aria-hidden />
                  <span className="font-medium">{t(`shared.verification.upload.${d}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={`mt-5 grid gap-3 ${slots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {slots.map((slot) => (
              <div key={slot}>
                <p className="label">{t(`shared.verification.upload.${slot}`)}</p>
                {files[slot] ? (
                  <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-ink-50">
                    <img src={files[slot].url} alt={t('shared.verification.upload.previewAlt', { side: t(`shared.verification.upload.${slot}`) })} className="aspect-[3/2] w-full object-cover" />
                    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-ink-700">
                        <FileImage className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="truncate">{files[slot].name}</span>
                      </span>
                      <button type="button" onClick={() => setFiles((f) => ({ ...f, [slot]: null }))} className="icon-btn text-terracotta-700 hover:bg-terracotta-50" aria-label={t('shared.verification.upload.remove')}>
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex aspect-[3/2] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 bg-white p-4 text-center text-sm text-ink-600 transition-colors hover:border-navy-300 focus-within:ring-2 focus-within:ring-navy-700">
                    <Upload className="h-6 w-6 text-navy-700" aria-hidden />
                    <span className="font-medium text-navy-900">{t('shared.verification.upload.choose')}</span>
                    <span>{t('shared.verification.upload.formats', { max: MAX_MB })}</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(slot, e.target.files?.[0])} />
                  </label>
                )}
              </div>
            ))}
          </div>
          {error && <p role="alert" className="field-error">{error}</p>}

          <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand-100 px-4 py-3 text-sm text-sand-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {t('shared.verification.upload.localOnly')}
          </p>
          <button type="submit" className="btn-primary mt-5">{t('shared.verification.upload.submit')}</button>
        </form>
      )}
    </div>
  )
}
