import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import ProjectLogo from '../ProjectLogo'
import { LikeButton, StarRating } from '../ui'
import { useProjectActions, InterestAction, ProjectTags, FundingBar } from './shared'
import { pick } from '../../services/format'

const pickTagline = (p) => pick(p.tagline)

/** Rating block: interactive stars (own rating) + average. */
export function RatingLine({ actions, name }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
      <StarRating value={actions.myRating} onRate={actions.rate} size="sm" label={t('investor.card.rateLabel', { name })} />
      <p className="text-xs tabular-nums text-ink-600" aria-live="polite">
        <span className="font-semibold text-navy-900">{actions.average ? actions.average.toFixed(1) : '–'}</span>
        <span> {t('investor.card.avg', { count: actions.count })}</span>
        {actions.myRating > 0 && <span className="ms-2 text-emerald-700">{t('investor.card.yours', { count: actions.myRating })}{actions.myStatus === 'pending' && ` · ${t('investor.rating.awaiting')}`}</span>}
      </p>
      {actions.ratingModal}
    </div>
  )
}

/** One ranked project as a row (ranks 4+ and filtered results). */
export default function ProjectRankCard({ project, onChange, showRank = true }) {
  const { t } = useTranslation()
  const a = useProjectActions(project, onChange)
  const to = `/investor/projects/${project.id}`
  return (
    <article data-tilt className="group relative grid gap-4 rounded-xl border border-navy-100 bg-white p-4 transition-colors hover:border-navy-300 sm:grid-cols-[auto_1fr] sm:p-5 lg:grid-cols-[auto_1fr_15rem]" aria-labelledby={`p-${project.id}`}>
      <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:gap-2">
        {showRank && (
          <span className="w-10 text-center text-2xl font-semibold tabular-nums text-navy-900 sm:text-3xl">
            <span className="sr-only">{t('ui.rank')} </span>
            {project.rank}
          </span>
        )}
        <ProjectLogo project={project} size="md" />
      </div>

      <div className="min-w-0 space-y-2.5">
        <div>
          <h3 id={`p-${project.id}`} className="text-lg leading-snug">
            <Link to={to} className="rounded hover:text-navy-700">{project.name}</Link>
          </h3>
          <p className="line-clamp-2 text-sm text-ink-600">{pickTagline(project)}</p>
        </div>
        <ProjectTags project={project} />
        <RatingLine actions={a} name={project.name} />
      </div>

      <div className="flex flex-col justify-between gap-3 sm:col-span-2 lg:col-span-1">
        <FundingBar project={project} />
        <div className="flex flex-wrap items-center gap-2">
          <LikeButton liked={a.liked} count={a.likeCount} onToggle={a.toggleLike} />
          <InterestAction project={project} status={a.status} onExpress={a.express} className="flex-1" />
          <Link to={to} className="icon-btn text-navy-900 hover:bg-navy-50" aria-label={t('investor.card.open', { name: project.name })}>
            <ChevronRight className="h-5 w-5 flip-x" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  )
}
