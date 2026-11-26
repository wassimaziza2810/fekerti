import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Clock, HandCoins } from 'lucide-react'
import { useAsync } from './ui'
import { useToast } from '../context/ToastContext'
import { paymentService } from '../services/paymentService'
import { formatDate, formatTND } from '../services/format'

/** Funding counts only when both sides confirm (brief v3 §7.3). The investor records, the owner confirms. */
export function RecordInvestment({ project, onDone }) {
  const { t } = useTranslation()
  const toast = useToast()
  const mine = useAsync(() => paymentService.investments().then((l) => l.filter((i) => i.projectId === project.id)), [project.id])
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!(Number(amount) >= 100)) return toast(t('investor.invest.amountError'), 'error')
    setBusy(true)
    try {
      await paymentService.recordInvestment(project.id, Number(amount), date)
      toast(t('investor.invest.sent'), 'success')
      setAmount('')
      mine.reload()
      onDone?.()
    } catch (err) {
      toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="card p-5" aria-labelledby="invest-title">
      <h2 id="invest-title" className="flex items-center gap-2 text-lg"><HandCoins className="h-5 w-5" aria-hidden />{t('investor.invest.title')}</h2>
      <p className="mt-1 text-sm text-ink-600">{t('investor.invest.text')}</p>
      <form onSubmit={submit} noValidate className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="inv-amount" className="label">{t('investor.invest.amount')}</label>
          <input id="inv-amount" type="number" inputMode="numeric" min={100} value={amount} onChange={(e) => setAmount(e.target.value)} className="input tabular-nums" />
        </div>
        <div>
          <label htmlFor="inv-date" className="label">{t('investor.invest.date')}</label>
          <input id="inv-date" type="date" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
        </div>
        <button type="submit" disabled={busy} className="btn-invest">{t('investor.invest.submit')}</button>
      </form>
      {mine.data?.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm">
          {mine.data.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink-50 px-3 py-2">
              <span className="tabular-nums">{formatTND(i.amount)} · {formatDate(i.date)}</span>
              <span className={`pill ${i.confirmedByOwner ? 'bg-emerald-100 text-emerald-800' : 'bg-gold-100 text-sand-900'}`}>
                {i.confirmedByOwner ? <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> : <Clock className="h-3.5 w-3.5" aria-hidden />}
                {t(i.confirmedByOwner ? 'investor.invest.confirmed' : 'investor.invest.waiting')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Owner: investments recorded by investors on this project, waiting for the owner's confirmation. */
export function ConfirmInvestments({ projectId, onDone }) {
  const { t } = useTranslation()
  const toast = useToast()
  const list = useAsync(() => paymentService.investments().then((l) => l.filter((i) => i.projectId === projectId && !i.confirmedByOwner)), [projectId])
  if (!list.data?.length) return null
  const confirm = async (i) => {
    try {
      await paymentService.confirmInvestment(i.id)
      toast(t('owner.invest.confirmed', { name: i.investorName }), 'success')
      list.reload()
      onDone?.()
    } catch (err) {
      toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
    }
  }
  return (
    <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6 lg:col-span-3" aria-labelledby="confirm-inv">
      <h2 id="confirm-inv" className="text-lg text-emerald-900">{t('owner.invest.title')}</h2>
      <p className="mt-1 text-sm text-emerald-900">{t('owner.invest.text')}</p>
      <ul className="mt-3 space-y-2">
        {list.data.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3">
            <span><span className="font-semibold text-navy-900">{i.investorName}</span> · <span className="tabular-nums">{formatTND(i.amount)}</span> · {formatDate(i.date)}</span>
            <button type="button" onClick={() => confirm(i)} className="btn-invest">{t('owner.invest.confirm')}</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
