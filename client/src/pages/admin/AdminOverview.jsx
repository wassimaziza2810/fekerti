import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ChevronRight, Flag, FolderClock, Inbox, UserCheck } from 'lucide-react'
import { adminService } from '../../services/userService'
import { projectService, referenceData, statusGroup } from '../../services/projectService'
import { adminDataService } from '../../services/adminDataService'
import { formatCompactTND, formatNumber, pick, timeAgo } from '../../services/format'
import { useAsync, Skeleton } from '../../components/ui'
import ProjectLogo from '../../components/ProjectLogo'
import Avatar from '../../components/Avatar'
import { ErrorState, PageHead, useTitle } from '../../components/shared/SharedUI'
import { BarList, SegmentBar } from '../../components/admin/Charts'
import { PROJECT_STATUS } from '../../components/admin/AdminUI'

export default function AdminOverview() {
  const { t } = useTranslation()
  useTitle(t('pages.adminOverview.title'))
  const users = useAsync(() => adminService.listUsers(), [])
  const projects = useAsync(() => projectService.listAll(), [])
  const reports = useAsync(() => adminDataService.reports(), [])

  const p = projects.data || []
  const u = users.data || []
  const r = reports.data || []
  const byStatus = (s) => p.filter((x) => statusGroup(x.status) === s)
  const pending = byStatus('in_review')
  const openReports = r.filter((x) => x.status === 'open')
  const unverified = u.filter((x) => !x.isVerified && x.role !== 'admin')
  const raised = p.reduce((s, x) => s + (x.amountRaised || 0), 0)

  const sectorRows = useMemo(
    () =>
      referenceData.SECTORS.map((s) => {
        const list = (projects.data || []).filter((x) => x.sector === s.id)
        return { id: s.id, label: pick(s.label), value: list.length, detail: t('admin.overview.sectorDetail', { amount: formatCompactTND(list.reduce((a, x) => a + (x.amountRaised || 0), 0)) }) }
      })
        .filter((row) => row.value > 0)
        .sort((a, b) => b.value - a.value),
    [projects.data, t],
  )

  const tiles = [
    { id: 'users', label: t('admin.overview.tiles.users'), value: users.error ? '—' : formatNumber(u.length), sub: users.error ? t('admin.overview.apiOffline') : t('admin.overview.tiles.usersSub', { owners: u.filter((x) => x.role === 'owner').length, investors: u.filter((x) => x.role === 'investor').length }), loading: users.loading && !users.data },
    { id: 'projects', label: t('admin.overview.tiles.projects'), value: formatNumber(p.length), sub: t('admin.overview.tiles.projectsSub', { count: pending.length }), loading: projects.loading && !projects.data },
    { id: 'reports', label: t('admin.overview.tiles.reports'), value: formatNumber(openReports.length), sub: t('admin.overview.tiles.reportsSub', { count: r.length }), loading: reports.loading && !reports.data },
    { id: 'raised', label: t('admin.overview.tiles.raised'), value: formatCompactTND(raised), sub: t('admin.overview.tiles.raisedSub', { count: p.filter((x) => x.amountRaised > 0).length }), loading: projects.loading && !projects.data },
  ]

  return (
    <div className="container-page py-8 md:py-12">
      <PageHead title={t('pages.adminOverview.title')} text={t('admin.overview.intro')} />

      <motion.dl initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((tile) => (
          <motion.div key={tile.id} variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.24 } } }} className="card p-4 sm:p-5">
            <dt className="text-sm text-ink-600">{tile.label}</dt>
            {tile.loading ? (
              <Skeleton className="mt-2 h-8 w-20" />
            ) : (
              <dd>
                <span className="mt-1 block text-2xl font-semibold tabular-nums text-navy-900 sm:text-3xl">{tile.value}</span>
                <span className="mt-1 block text-xs text-ink-600 sm:text-sm">{tile.sub}</span>
              </dd>
            )}
          </motion.div>
        ))}
      </motion.dl>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <section aria-labelledby="todo-title" className="card p-5 sm:p-6 lg:col-span-5 lg:row-span-2">
          <h2 id="todo-title" className="text-lg">{t('admin.overview.todo.title')}</h2>
          <p className="mt-0.5 text-sm text-ink-600">{t('admin.overview.todo.text')}</p>
          <TodoGroup icon={FolderClock} title={t('admin.overview.todo.pending', { count: pending.length })} all="/admin/projects" loading={projects.loading && !projects.data} empty={t('admin.overview.todo.pendingEmpty')}>
            {pending.slice(0, 4).map((x) => (
              <TodoItem key={x.id} to={`/admin/projects/${x.id}`} lead={<ProjectLogo project={x} size="xs" />} title={x.name} sub={`${x.ownerName}, ${timeAgo(x.createdAt)}`} />
            ))}
          </TodoGroup>
          <TodoGroup icon={Flag} title={t('admin.overview.todo.reports', { count: openReports.length })} all="/admin/reports" loading={reports.loading && !reports.data} empty={t('admin.overview.todo.reportsEmpty')}>
            {openReports.slice(0, 3).map((x) => (
              <TodoItem key={x.id} to="/admin/reports" lead={x.project ? <ProjectLogo project={x.project} size="xs" /> : <Flag className="h-5 w-5 text-terracotta-600" aria-hidden />} title={x.project?.name || '—'} sub={t(`admin.reports.reasons.${x.reason}`, { defaultValue: pick(x.reason) })} />
            ))}
          </TodoGroup>
          <TodoGroup icon={UserCheck} title={t('admin.overview.todo.unverified', { count: unverified.length })} all="/admin/users" loading={users.loading && !users.data} empty={users.error ? t('admin.overview.apiOffline') : t('admin.overview.todo.unverifiedEmpty')}>
            {unverified.slice(0, 3).map((x) => (
              <TodoItem key={x.id} to={`/admin/users/${x.id}`} lead={<Avatar name={x.fullName} size="xs" />} title={x.fullName} sub={x.email} />
            ))}
          </TodoGroup>
        </section>

        <section aria-labelledby="status-title" className="card p-5 sm:p-6 lg:col-span-7">
          <h2 id="status-title" className="text-lg">{t('admin.overview.statusChart')}</h2>
          <p className="mt-0.5 text-sm text-ink-600">{t('admin.overview.statusChartText', { count: p.length })}</p>
          <div className="mt-5">
            {projects.loading && !projects.data ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <SegmentBar title={t('admin.overview.statusChart')} segments={['in_review', 'approved', 'rejected'].map((s) => ({ id: s, label: t(`ui.status.${s}`), value: byStatus(s).length, tone: PROJECT_STATUS[s].fill, dot: PROJECT_STATUS[s].dot, icon: PROJECT_STATUS[s].icon }))} />
            )}
          </div>
        </section>

        <section aria-labelledby="sector-title" className="card p-5 sm:p-6 lg:col-span-7">
          <h2 id="sector-title" className="text-lg">{t('admin.overview.sectorChart')}</h2>
          <p className="mt-0.5 text-sm text-ink-600">{t('admin.overview.sectorChartText')}</p>
          <div className="mt-4">
            {projects.loading && !projects.data ? <Skeleton className="h-64 w-full" /> : projects.error ? <ErrorState error={projects.error} onRetry={projects.reload} /> : <BarList rows={sectorRows} title={t('admin.overview.sectorChart')} valueLabel={t('admin.overview.chartCount')} />}
          </div>
        </section>
      </div>
    </div>
  )
}

function TodoGroup({ icon: Icon, title, all, loading, empty, children }) {
  const { t } = useTranslation()
  const items = [children].flat().filter(Boolean)
  return (
    <div className="mt-5 border-t border-ink-100 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base text-navy-900">
          <Icon className="h-4 w-4 text-ink-600" aria-hidden />
          {title}
        </h3>
        <Link to={all} className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-navy-700 hover:underline">
          {t('admin.overview.todo.seeAll')}
          <ChevronRight className="h-4 w-4 flip-x" aria-hidden />
        </Link>
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-12 w-full" />
      ) : items.length ? (
        <ul className="mt-1 space-y-1">{items}</ul>
      ) : (
        <p className="mt-1 flex items-center gap-2 text-sm text-ink-600">
          <Inbox className="h-4 w-4" aria-hidden />
          {empty}
        </p>
      )}
    </div>
  )
}

function TodoItem({ to, lead, title, sub }) {
  return (
    <li>
      <Link to={to} className="-mx-2 flex min-h-[52px] items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-ink-50">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">{lead}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink-900">{title}</span>
          <span className="block truncate text-xs text-ink-600">{sub}</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-400 flip-x" aria-hidden />
      </Link>
    </li>
  )
}
