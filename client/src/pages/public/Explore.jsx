import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Lock, MapPin, Search, SearchX } from 'lucide-react'
import { useAsync, CardSkeletons, EmptyState } from '../../components/ui'
import ProjectLogo from '../../components/ProjectLogo'
import { usePageTitle, SectorIcon, FundingProgress, HiddenAmount } from '../../components/public/shared'
import { projectService, referenceData, sectorById, governorateById } from '../../services/projectService'
import { pick } from '../../services/format'

function ProjectCard({ p }) {
  const { t } = useTranslation()
  const sector = sectorById(p.sector)
  return (
    <li>
      <Link data-tilt to={`/projects/${p.id}`} className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-5 transition-colors duration-200 hover:border-navy-300">
        <div className="flex items-start gap-3">
          <ProjectLogo project={p} size="md" />
          <div className="min-w-0">
            <h2 className="truncate text-lg">{p.name}</h2>
            <p className="mt-0.5 line-clamp-2 text-sm text-ink-600">{pick(p.tagline)}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="pill bg-sand-100 text-sand-900"><SectorIcon name={sector?.icon} className="h-3.5 w-3.5" />{pick(sector?.label)}</span>
          <span className="pill bg-navy-50 text-navy-800"><MapPin className="h-3.5 w-3.5" aria-hidden />{pick(governorateById(p.governorate)?.label)}</span>
        </div>
        <div className="mt-auto pt-5">
          <FundingProgress project={p} />
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-600">
            <Lock className="h-3.5 w-3.5" aria-hidden />
            {t('public.explore.needed')} <HiddenAmount className="font-semibold text-navy-900" />
          </p>
        </div>
      </Link>
    </li>
  )
}

export default function Explore() {
  const { t } = useTranslation()
  usePageTitle(t('pages.explore.title'))
  const [sector, setSector] = useState('')
  const [q, setQ] = useState('')
  const query = useDeferredValue(q)
  const { data, loading } = useAsync(() => projectService.search({ sector, q: query }), [sector, query])
  const chip = (active) => `inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-navy-900 bg-navy-900 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-navy-300'}`

  return (
    <>
      <section className="border-b border-ink-100 bg-sand-50">
        <div className="container-page py-10 md:py-14">
          <h1 className="text-3xl md:text-5xl">{t('pages.explore.title')}</h1>
          <p className="mt-3 max-w-prose text-lg text-ink-700">{t('public.explore.lead')}</p>
          <div className="relative mt-8 max-w-xl">
            <label htmlFor="ex-search" className="sr-only">{t('public.explore.search')}</label>
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" aria-hidden />
            <input id="ex-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('public.explore.searchPh')} className="input ps-11" />
          </div>
          <div role="group" aria-label={t('public.explore.sectors')} className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <button type="button" aria-pressed={!sector} onClick={() => setSector('')} className={chip(!sector)}>{t('public.explore.all')}</button>
            {referenceData.SECTORS.map((s) => (
              <button key={s.id} type="button" aria-pressed={sector === s.id} onClick={() => setSector(sector === s.id ? '' : s.id)} className={chip(sector === s.id)}>
                <SectorIcon name={s.icon} />{pick(s.label)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <p className="text-sm text-ink-600" aria-live="polite">{!loading && data ? t('public.explore.count', { count: data.length }) : ' '}</p>
        {loading || !data ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><CardSkeletons count={6} className="h-60" /></div>
        ) : data.length === 0 ? (
          <div className="mt-4 max-w-lg">
            <EmptyState icon={SearchX} title={t('public.explore.emptyTitle')} text={t('public.explore.emptyText')} action={t('public.explore.reset')} onAction={() => (setQ(''), setSector(''))} />
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map((p) => <ProjectCard key={p.id} p={p} />)}</ul>
        )}

        <div className="on-dark mt-12 flex flex-col items-start gap-5 rounded-xl bg-navy-950 p-6 text-navy-100 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <h2 className="text-2xl text-white">{t('public.explore.gateTitle')}</h2>
            <p className="mt-2 max-w-prose text-navy-200">{t('public.explore.gateText')}</p>
          </div>
          <Link to="/signup/investor" className="btn shrink-0 bg-emerald-400 text-navy-950 hover:bg-emerald-300">{t('public.explore.gateCta')}</Link>
        </div>
      </section>
    </>
  )
}
