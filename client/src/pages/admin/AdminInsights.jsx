import { useTranslation } from 'react-i18next'
import { Download } from 'lucide-react'
import api from '../../services/api'
import { useAsync, Skeleton } from '../../components/ui'
import { sectorById, governorateById } from '../../services/projectService'
import { formatNumber, formatTND, pick } from '../../services/format'
import { useTitle } from '../../components/shared/SharedUI'

// Palette validated with the dataviz validator (light surface): owners = terracotta-500, investors = navy-500,
// single-series magnitude = emerald-500. Marks carry the colour; text stays in ink tokens.
const SERIES = { owner: 'bg-terracotta-500', investor: 'bg-navy-500' }

/** One CSV per chart (first row = headers). */
function downloadCsv(name, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `fekrti-${name}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

function ChartCard({ id, title, text, csv, children, className = '' }) {
  const { t } = useTranslation()
  return (
    <section aria-labelledby={`${id}-title`} className={`card p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-lg">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-ink-600">{text}</p>}
        </div>
        <button type="button" onClick={() => downloadCsv(id, csv)} className="btn-ghost shrink-0 px-3 text-sm" aria-label={t('admin.insights.csvFor', { title })}>
          <Download className="h-4 w-4" aria-hidden />
          CSV
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Ranked horizontal bars: thin marks, value at the end, hover title; a table view sits behind <details>. */
function Bars({ rows, label, empty }) {
  const { t } = useTranslation()
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.some((r) => r.value)) return <p className="text-sm text-ink-600">{empty}</p>
  return (
    <>
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li key={r.id} className="grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3 text-sm" title={`${label(r)}: ${formatNumber(r.value)}`}>
            <span className="truncate text-ink-800">{label(r)}</span>
            <span className="h-3 rounded-e bg-ink-100/60" aria-hidden="true">
              <span className="block h-3 rounded-e bg-emerald-500 transition-[width] duration-300" style={{ width: `${(r.value / max) * 100}%` }} />
            </span>
            <span className="tabular-nums text-ink-900">{formatNumber(r.value)}</span>
          </li>
        ))}
      </ul>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-navy-700">{t('admin.insights.table')}</summary>
        <table className="mt-2 w-full text-start">
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-ink-100"><th scope="row" className="py-1 text-start font-normal">{label(r)}</th><td className="py-1 text-end tabular-nums">{r.value}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

/** Sign-ups per week, owners vs investors: grouped thin columns, legend always shown (2 series), hover title per column. */
function Signups({ rows }) {
  const { t } = useTranslation()
  const max = Math.max(1, ...rows.flatMap((r) => [r.owner, r.investor]))
  return (
    <>
      <ul className="mb-3 flex flex-wrap gap-4 text-sm text-ink-700" aria-label={t('admin.insights.legend')}>
        {['owner', 'investor'].map((k) => (
          <li key={k} className="flex items-center gap-2"><span className={`h-3 w-3 rounded-sm ${SERIES[k]}`} aria-hidden="true" />{t(`admin.insights.roles.${k}`)}</li>
        ))}
      </ul>
      <div dir="ltr" className="flex h-48 items-end gap-1.5 border-b border-ink-200" role="img" aria-label={t('admin.insights.signupsAria', { owners: rows.reduce((s, r) => s + r.owner, 0), investors: rows.reduce((s, r) => s + r.investor, 0) })}>
        {rows.map((r) => (
          <div key={r.week} className="flex h-full flex-1 items-end justify-center gap-0.5">
            {['owner', 'investor'].map((k) => (
              <span key={k} title={`${r.week} · ${t(`admin.insights.roles.${k}`)}: ${r[k]}`} className={`w-full max-w-[14px] rounded-t ${SERIES[k]}`} style={{ height: `${(r[k] / max) * 100}%`, minHeight: r[k] ? 4 : 0 }} />
            ))}
          </div>
        ))}
      </div>
      <div dir="ltr" className="mt-1 flex gap-1.5 text-[11px] tabular-nums text-ink-500" aria-hidden="true">
        {rows.map((r, i) => <span key={r.week} className="flex-1 text-center">{i % 3 === 0 ? r.week.slice(5) : ''}</span>)}
      </div>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-navy-700">{t('admin.insights.table')}</summary>
        <table className="mt-2 w-full">
          <thead><tr><th className="text-start font-medium">{t('admin.insights.week')}</th><th className="text-end font-medium">{t('admin.insights.roles.owner')}</th><th className="text-end font-medium">{t('admin.insights.roles.investor')}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.week} className="border-t border-ink-100"><td className="py-1 tabular-nums">{r.week}</td><td className="py-1 text-end tabular-nums">{r.owner}</td><td className="py-1 text-end tabular-nums">{r.investor}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  )
}

function Stat({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-ink-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-navy-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-600">{sub}</p>}
    </div>
  )
}

/** Admin market insights (brief v3 §8): key moments only, each chart exportable as CSV. */
export default function AdminInsights() {
  const { t } = useTranslation()
  useTitle(t('admin.insights.title'))
  const { data: d, loading } = useAsync(() => api.get('/admin/insights').then((r) => r.data), [])
  const sector = (r) => pick(sectorById(r.id)?.label) || r.id
  const place = (r) => pick(governorateById(r.id)?.label) || r.id
  const money = (m) => formatTND(m / 1000, { decimals: 3 })

  if (loading || !d) return <div className="container-page py-10"><Skeleton className="h-96 w-full rounded-3xl" /></div>
  const reviewH = d.reviews.avgHours
  return (
    <div className="container-page py-8 md:py-10">
      <h1 className="text-3xl md:text-4xl">{t('admin.insights.title')}</h1>
      <p className="mt-1 max-w-prose text-ink-600">{t('admin.insights.intro')}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t('admin.insights.revenueNet')} value={money(d.revenue.net)} sub={t('admin.insights.revenueSub', { fees: money(d.revenue.projectFee), plans: money(d.revenue.plan), refunds: money(d.revenue.refunded) })} />
        <Stat label={t('admin.insights.reviewTime')} value={reviewH == null ? '—' : reviewH < 1 ? t('admin.insights.lessThanHour') : t('admin.insights.hours', { count: Math.round(reviewH) })} sub={t('admin.insights.reviewSub', { count: d.reviews.count })} />
        <Stat label={t('admin.insights.submitted')} value={formatNumber(d.funnel[0].value)} />
        <Stat label={t('admin.insights.funded')} value={formatNumber(d.funnel[4].value)} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ChartCard id="signups" title={t('admin.insights.signups')} text={t('admin.insights.signupsText')} csv={[['week', 'owners', 'investors'], ...d.signups.map((r) => [r.week, r.owner, r.investor])]} className="lg:col-span-2">
          <Signups rows={d.signups} />
        </ChartCard>
        <ChartCard id="funnel" title={t('admin.insights.funnel')} text={t('admin.insights.funnelText')} csv={[['stage', 'projects'], ...d.funnel.map((r) => [r.id, r.value])]}>
          <Bars rows={d.funnel} label={(r) => t(`admin.insights.stages.${r.id}`)} empty={t('admin.insights.empty')} />
        </ChartCard>
        <ChartCard id="interest-sectors" title={t('admin.insights.interestSectors')} csv={[['sector', 'interests'], ...d.interestSectors.map((r) => [r.id, r.value])]}>
          <Bars rows={d.interestSectors.slice(0, 8)} label={sector} empty={t('admin.insights.empty')} />
        </ChartCard>
        <ChartCard id="sectors" title={t('admin.insights.bySector')} csv={[['sector', 'projects'], ...d.bySector.map((r) => [r.id, r.value])]}>
          <Bars rows={d.bySector} label={sector} empty={t('admin.insights.empty')} />
        </ChartCard>
        <ChartCard id="governorates" title={t('admin.insights.byGovernorate')} csv={[['governorate', 'projects'], ...d.byGovernorate.map((r) => [r.id, r.value])]}>
          <Bars rows={d.byGovernorate.slice(0, 12)} label={place} empty={t('admin.insights.empty')} />
        </ChartCard>
        <ChartCard id="heard-from" title={t('admin.insights.heard')} text={t('admin.insights.heardText', { count: d.heardUnknown })} csv={[['source', 'users'], ...d.heard.map((r) => [r.id, r.value]), ['not_answered', d.heardUnknown]]}>
          <Bars rows={d.heard} label={(r) => t(`auth.heardFrom.options.${r.id}`)} empty={t('admin.insights.heardEmpty')} />
        </ChartCard>
      </div>
    </div>
  )
}
