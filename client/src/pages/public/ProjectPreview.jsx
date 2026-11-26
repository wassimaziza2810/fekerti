import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, FileText, Lock } from 'lucide-react'
import { useAsync, Skeleton, VerifiedBadge } from '../../components/ui'
import ProjectLogo, { ProjectCover } from '../../components/ProjectLogo'
import Avatar from '../../components/Avatar'
import StatusPage from './StatusPage'
import { usePageTitle, SectorIcon, FundingProgress, HiddenAmount } from '../../components/public/shared'
import { projectService, sectorById, governorateById, referenceData } from '../../services/projectService'
import { pick } from '../../services/format'

/** Member-only content, rendered blurred and hidden from assistive tech; the overlay card carries the message. */
function Locked({ p }) {
  const { t } = useTranslation()
  const block = (title, text) => (
    <div>
      <h3 className="text-lg">{title}</h3>
      <p className="mt-1 text-ink-700">{pick(text)}</p>
    </div>
  )
  return (
    <div className="relative mt-10 overflow-hidden rounded-3xl border border-ink-100">
      <div aria-hidden="true" inert className="pointer-events-none select-none space-y-6 p-6 blur-[6px] md:p-10">
        {block(t('public.preview.pitch'), p.pitch)}
        <div className="grid gap-6 md:grid-cols-2">
          {block(t('public.preview.problem'), p.problem)}
          {block(t('public.preview.solution'), p.solution)}
        </div>
        {block(t('public.preview.useOfFunds'), p.useOfFunds)}
        <div>
          <h3 className="text-lg">{t('public.preview.team')}</h3>
          <ul className="mt-3 flex flex-wrap gap-4">
            {p.team.map((m) => <li key={m.name} className="flex items-center gap-2"><Avatar name={m.name} size="sm" /><span>{m.name}<br /><span className="text-sm text-ink-600">{pick(m.role)}</span></span></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-lg">{t('public.preview.documents')}</h3>
          <ul className="mt-3 space-y-2">
            {(p.documents || []).map((d) => <li key={d.name} className="flex items-center gap-2"><FileText className="h-4 w-4" />{d.name} <span className="text-ink-500">{d.size}</span></li>)}
          </ul>
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/40 p-4">
        <div className="w-full max-w-md rounded-2xl border border-ink-100 bg-white p-6 shadow-xl shadow-navy-950/10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white"><Lock className="h-6 w-6" aria-hidden /></span>
          <h2 className="mt-4 text-xl">{t('public.preview.lockedTitle')}</h2>
          <p className="mt-2 text-sm text-ink-600">{t('public.preview.lockedText')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/signup/investor" className="btn-invest">{t('public.preview.signup')}</Link>
            <Link to="/login" state={{ from: `/investor/projects/${p.id}` }} className="btn-outline">{t('public.preview.login')}</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProjectPreview() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { data: p, loading } = useAsync(() => projectService.getById(id), [id])
  usePageTitle(p?.status === 'approved' ? p.name : t('pages.projectPreview.title'))

  if (loading)
    return (
      <div className="container-page py-8">
        <Skeleton className="h-40 w-full rounded-3xl md:h-56" />
        <Skeleton className="mt-6 h-8 w-1/2" />
        <Skeleton className="mt-3 h-4 w-2/3" />
      </div>
    )
  if (!p || p.status !== 'approved') return <StatusPage code={404} />

  const sector = sectorById(p.sector)
  const facts = [
    [t('public.preview.sector'), <span key="s" className="inline-flex items-center gap-1.5"><SectorIcon name={sector?.icon} />{pick(sector?.label)}</span>],
    [t('public.preview.governorate'), pick(governorateById(p.governorate)?.label)],
    [t('public.preview.stage'), pick(referenceData.STAGES.find((s) => s.id === p.stage)?.label)],
  ]

  return (
    <article className="container-page py-6 md:py-10">
      <Link to="/explore" className="btn-ghost -ms-5"><ArrowLeft className="flip-x h-4 w-4" aria-hidden />{t('public.preview.back')}</Link>
      <div className="mt-2 overflow-hidden rounded-3xl"><ProjectCover project={p} className="h-36 md:h-56" /></div>
      <div className="-mt-10 flex flex-col gap-6 px-2 md:-mt-12 md:flex-row md:items-end md:justify-between md:px-6">
        <div className="flex items-end gap-4">
          <ProjectLogo project={p} size="xl" className="ring-4 ring-white" />
          <div className="pb-1">
            <h1 className="text-3xl md:text-4xl">{p.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-ink-600">{t('public.preview.owner', { name: p.ownerName })}{p.ownerVerified && <VerifiedBadge className="h-4 w-4 shrink-0" />}</p>
          </div>
        </div>
      </div>
      <p className="mt-6 max-w-prose text-xl text-ink-800">{pick(p.tagline)}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_20rem]">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-sand-50 p-4">
              <dt className="text-sm text-ink-600">{label}</dt>
              <dd className="mt-1 font-semibold text-navy-900">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="rounded-2xl border border-ink-100 p-4">
          <p className="text-sm text-ink-600">{t('public.preview.funding')}</p>
          <div className="mt-2"><FundingProgress project={p} /></div>
          <p className="mt-2 text-sm text-ink-600">{t('public.explore.needed')} <HiddenAmount className="font-semibold text-navy-900" /></p>
        </div>
      </div>

      <Locked p={p} />
    </article>
  )
}
