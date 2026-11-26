import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight, FolderOpen, UserX } from 'lucide-react'
import api from '../../services/api'
import { projectService } from '../../services/projectService'
import { formatCompactTND, formatDate } from '../../services/format'
import { useAsync, Skeleton, EmptyState, VerifiedBadge } from '../../components/ui'
import Avatar from '../../components/Avatar'
import ProjectLogo from '../../components/ProjectLogo'
import { PlanBadge } from '../../components/Plans'
import { ErrorState, useTitle } from '../../components/shared/SharedUI'
import { BackLink, RolePill, StatusPill, placeOf } from '../../components/admin/AdminUI'
import VerifyToggle from '../../components/admin/VerifyToggle'

const getUser = (id) => api.get('/admin/users/' + id).then((r) => r.data.user)

export default function AdminUser() {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const { data: user, loading, error, reload, setData } = useAsync(() => getUser(id), [id])
  useTitle(user?.fullName || t('pages.adminUser.title'))

  return (
    <div className="container-page max-w-4xl py-8 md:py-12">
      <BackLink to="/admin/users">{t('admin.users.back')}</BackLink>
      <div className="mt-4">
        {loading && !user ? (
          <Skeleton className="h-56 w-full rounded-2xl" />
        ) : error ? (
          error.code === 'NOT_FOUND' ? <EmptyState icon={UserX} title={t('admin.users.notFound')} text={t('errors.NOT_FOUND')} action={t('admin.users.back')} to="/admin/users" /> : <ErrorState error={error} onRetry={reload} />
        ) : (
          <>
            <section className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar name={user.fullName} src={user.avatarUrl} size="lg" />
                <div className="min-w-0 flex-1">
                  <h1 className="flex items-center gap-2 text-2xl">
                    <span className="truncate">{user.fullName}</span>
                    {user.isVerified && <VerifiedBadge className="shrink-0" />}
                  </h1>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <RolePill role={user.role} />
                    {user.role === 'owner' && <PlanBadge plan={user.subscriptionPlan || 'basic'} />}
                  </div>
                </div>
                <VerifyToggle user={user} onChange={setData} />
              </div>
              <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-ink-100 pt-5 sm:grid-cols-2">
                {[
                  ['email', user.email],
                  ['phone', user.phone || '—'],
                  ['governorate', placeOf(user.governorate)],
                  ['language', user.preferredLanguage ? t(`lang.${user.preferredLanguage}`) : '—'],
                  ['joined', formatDate(user.createdAt)],
                  ['rules', user.acceptedRulesAt ? t('admin.user.rulesOn', { date: formatDate(user.acceptedRulesAt) }) : t('admin.user.rulesNo')],
                  ['verified', user.isVerified ? t('admin.users.yes') : t('admin.users.no')],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-ink-600">{t(`admin.user.fields.${k}`)}</dt>
                    <dd className="mt-0.5 break-words font-medium text-ink-900" lang={k === 'email' ? 'en' : i18n.language}>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {user.role === 'owner' && <OwnerProjects email={user.email} />}
          </>
        )}
      </div>
    </div>
  )
}

function OwnerProjects({ email }) {
  const { t } = useTranslation()
  const { data, loading } = useAsync(() => projectService.byOwner(email), [email])
  return (
    <section aria-labelledby="owner-projects" className="mt-5">
      <h2 id="owner-projects" className="text-lg">{t('admin.user.projects', { count: data?.length ?? 0 })}</h2>
      <div className="mt-3">
        {loading ? (
          <Skeleton className="h-20 w-full rounded-2xl" />
        ) : !data.length ? (
          <EmptyState icon={FolderOpen} title={t('admin.user.noProjects')} />
        ) : (
          <ul className="card divide-y divide-ink-100">
            {data.map((p) => (
              <li key={p.id}>
                <Link to={`/admin/projects/${p.id}`} className="flex min-h-[64px] items-center gap-3 px-4 py-3 hover:bg-ink-50">
                  <ProjectLogo project={p} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-navy-900">{p.name}</span>
                    <span className="block text-sm tabular-nums text-ink-600">{t('admin.projects.raisedOf', { raised: formatCompactTND(p.amountRaised), needed: formatCompactTND(p.amountNeeded) })}</span>
                  </span>
                  <StatusPill status={p.status} />
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-400 flip-x" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
