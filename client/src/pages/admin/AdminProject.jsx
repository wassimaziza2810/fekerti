import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CircleAlert, CircleCheck, CircleX, ExternalLink, FileText, FolderX, Heart, Star } from 'lucide-react'
import { projectService, referenceData, sectorById, statusGroup } from '../../services/projectService'
import { adminDataService } from '../../services/adminDataService'
import { formatCompactTND, formatDate, formatTND, pick } from '../../services/format'
import { useToast } from '../../context/ToastContext'
import { useAsync, Skeleton, EmptyState, Modal, ProgressBar } from '../../components/ui'
import ProjectLogo from '../../components/ProjectLogo'
import Avatar from '../../components/Avatar'
import { PlanBadge } from '../../components/Plans'
import { ErrorState, useTitle } from '../../components/shared/SharedUI'
import { BackLink, RNE_FORMAT, StatusPill, placeOf } from '../../components/admin/AdminUI'

export default function AdminProject() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: p, loading, error, reload } = useAsync(() => projectService.getById(id), [id])
  useTitle(p ? t('admin.project.docTitle', { name: p.name }) : t('pages.adminProject.title'))
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [busy, setBusy] = useState(false)

  async function moderate(status) {
    if (status === 'rejected' && !reason.trim()) return setReasonError(t('admin.project.reasonRequired'))
    setBusy(true)
    try {
      await adminDataService.moderate(id, status, reason)
      toast(t(status === 'approved' ? 'admin.project.approvedToast' : 'admin.project.rejectedToast', { name: p.name }), status === 'approved' ? 'success' : 'info')
      setRejectOpen(false)
      navigate('/admin/projects')
    } catch (err) {
      if (err.code === 'REASON_REQUIRED') setReasonError(t('admin.project.reasonRequired'))
      else toast(t(`errors.${err.code || 'SERVER_ERROR'}`), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading && !p)
    return (
      <div className="container-page py-8 md:py-12">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="mt-4 h-72 w-full rounded-2xl" />
      </div>
    )
  if (error) return <div className="container-page py-8"><ErrorState error={error} onRetry={reload} /></div>
  if (!p)
    return (
      <div className="container-page max-w-xl py-8 md:py-12">
        <EmptyState icon={FolderX} title={t('admin.project.notFound')} text={t('errors.NOT_FOUND')} action={t('admin.project.back')} to="/admin/projects" />
      </div>
    )

  const rneOk = RNE_FORMAT.test(p.rne || '')
  const stage = referenceData.STAGES.find((s) => s.id === p.stage)
  const text = (k) => pick(p[k])

  return (
    <div className="container-page py-8 md:py-12">
      <BackLink to="/admin/projects">{t('admin.project.back')}</BackLink>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        <ProjectLogo project={p} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl md:text-3xl">{p.name}</h1>
            <StatusPill status={p.status} />
          </div>
          {text('tagline') && <p className="mt-1 text-ink-600">{text('tagline')}</p>}
          <p className="mt-1 text-sm text-ink-500">{t('admin.project.submitted', { date: formatDate(p.createdAt) })}</p>
        </div>
      </header>

      {p.status === 'rejected' && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-terracotta-200 bg-terracotta-50 p-4 text-terracotta-900">
          <CircleX className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">{t('admin.project.currentReason')}</p>
            <p className="mt-0.5">{pick(p.rejectionReason) || t('admin.project.noReason')}</p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.content')}</h2>
            <dl className="mt-4 space-y-4">
              {['pitch', 'problem', 'solution', 'useOfFunds'].map((k) => (
                <div key={k}>
                  <dt className="text-sm font-medium text-ink-600">{t(`admin.project.fields.${k}`)}</dt>
                  <dd className="mt-1 max-w-prose whitespace-pre-line text-ink-900">{text(k) || '—'}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.team')}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {(p.team || []).map((m, i) => (
                <li key={i} className="flex items-center gap-3">
                  <Avatar name={m.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink-900">{m.name}</span>
                    <span className="block truncate text-sm text-ink-600">{pick(m.role)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.documents')}</h2>
            {p.documents?.length ? (
              <ul className="mt-3 divide-y divide-ink-100">
                {p.documents.map((d) => (
                  <li key={d.name} className="flex min-h-[52px] items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-navy-700" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-ink-900">{d.name}</span>
                    <span className="shrink-0 text-sm tabular-nums text-ink-500">{d.size}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-600">{t('admin.project.noDocuments')}</p>
            )}
            <p className="mt-3 text-xs text-ink-500">{t('admin.project.documentsNote')}</p>
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.decision')}</h2>
            <p className="mt-1 text-sm text-ink-600">{t(`admin.project.decisionText.${statusGroup(p.status)}`)}</p>
            <div className="mt-4 grid gap-2">
              {['submitted', 'in_review'].includes(p.status) && (
                <button type="button" onClick={() => moderate('approved')} disabled={busy} className="btn-invest">
                  <CircleCheck className="h-4 w-4" aria-hidden />
                  {t('admin.project.approve')}
                </button>
              )}
              {['submitted', 'in_review', 'approved'].includes(p.status) && (
                <button type="button" onClick={() => (setReasonError(''), setRejectOpen(true))} disabled={busy} className="btn border border-terracotta-200 bg-white text-terracotta-700 hover:bg-terracotta-50">
                  <CircleX className="h-4 w-4" aria-hidden />
                  {t('admin.project.reject')}
                </button>
              )}
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.rne')}</h2>
            <p className="mt-2 font-semibold tabular-nums tracking-wider text-navy-900" dir="ltr">{p.rne || '—'}</p>
            <p className={`mt-2 flex items-start gap-2 text-sm ${rneOk ? 'text-emerald-800' : 'text-terracotta-800'}`}>
              {rneOk ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
              {t(rneOk ? 'admin.project.rneValid' : 'admin.project.rneInvalid')}
            </p>
            {/* Format check only here; live RNE verification is the extension point in pages/owner/LaunchPad.jsx. */}
            <p className="mt-2 text-xs text-ink-500">{t('admin.project.rneNote')}</p>
            <a href="https://www.registre-entreprises.tn/rne-public/#/" target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-navy-700 hover:underline">
              {t('admin.project.rneOpen')}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.facts')}</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {[
                ['sector', pick(sectorById(p.sector)?.label) || p.sector],
                ['governorate', placeOf(p.governorate)],
                ['stage', pick(stage?.label) || t(`ui.stage.${p.stage}`, { defaultValue: p.stage })],
                ['amountNeeded', formatTND(p.amountNeeded)],
                ['amountRaised', formatTND(p.amountRaised)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-ink-600">{t(`admin.project.fields.${k}`)}</dt>
                  <dd className="text-end font-medium tabular-nums text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3">
              <ProgressBar value={p.amountRaised} max={p.amountNeeded || 1} label={t('admin.projects.raisedOf', { raised: formatCompactTND(p.amountRaised), needed: formatCompactTND(p.amountNeeded) })} />
            </div>
            <p className="mt-3 flex items-center gap-4 text-sm text-ink-600">
              <span className="inline-flex items-center gap-1"><Heart className="h-4 w-4" aria-hidden />{t('admin.project.likes', { count: p.likes })}</span>
              <span className="inline-flex items-center gap-1"><Star className="h-4 w-4" aria-hidden />{t('admin.project.ratings', { avg: Number(p.ratingAvg || 0).toFixed(1), count: p.ratingCount })}</span>
            </p>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg">{t('admin.project.owner')}</h2>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={p.ownerName} size="md" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy-900">{p.ownerName}</p>
                <p className="truncate text-sm text-ink-600">{p.ownerEmail}</p>
              </div>
            </div>
            <div className="mt-3"><PlanBadge plan={p.ownerPlan || 'basic'} /></div>
          </section>
        </aside>
      </div>

      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title={t('admin.project.rejectTitle', { name: p.name })}>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            moderate('rejected')
          }}
        >
          <p className="text-sm text-ink-600">{t('admin.project.rejectText')}</p>
          <label htmlFor="reject-reason" className="label mt-4">{t('admin.project.reason')}</label>
          <textarea
            id="reject-reason"
            rows={4}
            value={reason}
            onChange={(e) => (setReason(e.target.value), reasonError && setReasonError(''))}
            aria-invalid={!!reasonError}
            aria-describedby={reasonError ? 'reason-err' : undefined}
            placeholder={t('admin.project.reasonPlaceholder')}
            className={`input py-2.5 ${reasonError ? 'input-error' : ''}`}
          />
          {reasonError && <p id="reason-err" className="field-error">{reasonError}</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setRejectOpen(false)} className="btn-ghost">{t('admin.project.keepPending')}</button>
            <button type="submit" disabled={busy} className="btn bg-terracotta-600 text-white hover:bg-terracotta-700">{t('admin.project.confirmReject')}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
