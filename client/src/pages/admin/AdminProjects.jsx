import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight, FolderSearch, Search } from 'lucide-react'
import { projectService, sectorById, statusGroup } from '../../services/projectService'
import { formatCompactTND, pick, timeAgo } from '../../services/format'
import { useAsync, Skeleton, EmptyState } from '../../components/ui'
import ProjectLogo from '../../components/ProjectLogo'
import { ErrorState, FilterTabs, PageHead, useTitle } from '../../components/shared/SharedUI'
import { StatusPill, placeOf, useDebounced } from '../../components/admin/AdminUI'

const STATUSES = ['in_review', 'approved', 'rejected', 'all']

export default function AdminProjects() {
  const { t } = useTranslation()
  useTitle(t('pages.adminProjects.title'))
  const { data, loading, error, reload } = useAsync(() => projectService.listAll(), [])
  const [status, setStatus] = useState('in_review')
  const [q, setQ] = useState('')
  const needle = useDebounced(q.trim().toLowerCase(), 200)
  const all = data || []

  const list = all
        .filter((p) => status === 'all' || statusGroup(p.status) === status)
        .filter((p) => !needle || [p.name, p.ownerName, p.ownerEmail, p.rne].join(' ').toLowerCase().includes(needle))
        // Oldest pending first (first in, first reviewed); otherwise newest first.
        .sort((a, b) => (status === 'in_review' ? 1 : -1) * (new Date(a.createdAt) - new Date(b.createdAt)))
  const tabs = STATUSES.map((s) => ({ id: s, label: s === 'all' ? t('admin.projects.all') : t(`ui.status.${s}`), count: s === 'all' ? all.length : all.filter((p) => statusGroup(p.status) === s).length }))

  return (
    <div className="container-page py-8 md:py-12">
      <PageHead title={t('pages.adminProjects.title')} text={t('admin.projects.intro')} />
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs items={tabs} value={status} onChange={setStatus} label={t('admin.projects.statusFilter')} />
        <div className="relative lg:w-80">
          <label htmlFor="project-search" className="sr-only">{t('admin.projects.search')}</label>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <input id="project-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('admin.projects.search')} className="input ps-10" />
        </div>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>
        ) : !list.length ? (
          <EmptyState icon={FolderSearch} title={t(status === 'in_review' && !needle ? 'admin.projects.queueEmpty' : 'admin.projects.emptyTitle')} text={t(status === 'pending' && !needle ? 'admin.projects.queueEmptyText' : 'admin.projects.emptyText')} />
        ) : (
          <ul className="card divide-y divide-ink-100">
            {list.map((p) => (
              <li key={p.id}>
                <Link to={`/admin/projects/${p.id}`} className="flex min-h-[76px] items-center gap-3 px-4 py-3 hover:bg-ink-50 sm:gap-4">
                  <ProjectLogo project={p} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate font-semibold text-navy-900">{p.name}</span>
                      <StatusPill status={p.status} />
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-ink-600">
                      {t('admin.projects.rowMeta', { owner: p.ownerName, sector: pick(sectorById(p.sector)?.label) || p.sector, place: placeOf(p.governorate) })}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-end sm:block">
                    <span className="block text-sm font-semibold tabular-nums text-ink-900">{formatCompactTND(p.amountNeeded)}</span>
                    <span className="block text-xs text-ink-500">{timeAgo(p.createdAt)}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-400 flip-x" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
