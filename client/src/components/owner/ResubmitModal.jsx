import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Send } from 'lucide-react'
import { Modal } from '../ui'
import { useToast } from '../../context/ToastContext'
import { projectService } from '../../services/projectService'
import { pick } from '../../services/format'

const TEXTS = [
  ['pitch', 40, 600],
  ['problem', 20, 400],
  ['solution', 20, 400],
]

/** Rejected project -> edit the key fields -> back to pending. Shared by the Atelier board and the owner project page. */
export default function ResubmitModal({ project, open, onClose, onDone }) {
  const { t } = useTranslation()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (open && project)
      reset({ name: project.name, pitch: pick(project.pitch) || '', problem: pick(project.problem) || '', solution: pick(project.solution) || '', amountNeeded: project.amountNeeded })
  }, [open, project, reset])

  const submit = async (values) => {
    setBusy(true)
    try {
      await projectService.resubmit(project.id, { ...values, amountNeeded: Number(values.amountNeeded) })
      toast(t('owner.resubmit.done'), 'success')
      onDone?.()
      onClose()
    } finally {
      setBusy(false)
    }
  }

  const err = (name) => errors[name] && <p id={`rs-${name}-err`} className="field-error">{errors[name].message}</p>
  const aria = (name) => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `rs-${name}-err` : undefined })

  return (
    <Modal open={open} onClose={onClose} title={t('owner.resubmit.title')} wide>
      <p className="-mt-2 mb-5 text-sm text-ink-600">{t('owner.resubmit.intro')}</p>
      {project?.rejectionReason && <p className="mb-5 rounded-xl bg-terracotta-50 p-3 text-sm text-terracotta-900">{pick(project.rejectionReason)}</p>}
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="rs-name" className="label">{t('owner.resubmit.name')}</label>
          <input
            id="rs-name"
            className={`input ${errors.name ? 'input-error' : ''}`}
            {...aria('name')}
            {...register('name', {
              required: t('owner.errors.required'),
              minLength: { value: 2, message: t('owner.errors.minLength', { count: 2 }) },
              maxLength: { value: 60, message: t('owner.errors.maxLength', { count: 60 }) },
            })}
          />
          {err('name')}
        </div>
        {TEXTS.map(([name, min, max]) => (
          <div key={name}>
            <label htmlFor={`rs-${name}`} className="label">{t(`owner.resubmit.${name}`)}</label>
            <textarea
              id={`rs-${name}`}
              rows={3}
              className={`input py-2.5 ${errors[name] ? 'input-error' : ''}`}
              {...aria(name)}
              {...register(name, {
                required: t('owner.errors.required'),
                minLength: { value: min, message: t('owner.errors.minLength', { count: min }) },
                maxLength: { value: max, message: t('owner.errors.maxLength', { count: max }) },
              })}
            />
            {err(name)}
          </div>
        ))}
        <div>
          <label htmlFor="rs-amount" className="label">{t('owner.resubmit.amount')}</label>
          <input
            id="rs-amount"
            type="number"
            inputMode="numeric"
            className={`input tabular-nums ${errors.amountNeeded ? 'input-error' : ''}`}
            {...aria('amountNeeded')}
            {...register('amountNeeded', {
              required: t('owner.errors.required'),
              validate: (v) => (Number(v) >= 1000 && Number(v) <= 10000000) || t('owner.errors.amount'),
            })}
          />
          {err('amountNeeded')}
        </div>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-ghost">{t('owner.resubmit.cancel')}</button>
          <button type="submit" disabled={busy} className="btn-owner">
            <Send className="h-4 w-4 flip-x" aria-hidden />
            {busy ? t('owner.resubmit.sending') : t('owner.resubmit.send')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
