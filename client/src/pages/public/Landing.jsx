import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Check, Hammer, Radar, ShieldCheck } from 'lucide-react'
import { useAsync, Reveal, Skeleton, CardSkeletons } from '../../components/ui'
import ProjectLogo from '../../components/ProjectLogo'
import PlanCards from '../../components/Plans'
import { usePageTitle, SectorIcon, Khatam, FundingProgress } from '../../components/public/shared'
import { projectService, sectorById } from '../../services/projectService'
import { pick, formatNumber, formatCompactTND } from '../../services/format'

/** The hero's one orchestrated moment: a seed in the soil sprouts and climbs the funding gauge to its goal. */
function SeedToFunding({ pct = 72 }) {
  const reduce = useReducedMotion()
  const top = 360 - (280 * pct) / 100 // y where the stem reaches on the gauge
  const grow = (delay, duration = 0.3) => (reduce ? { duration: 0 } : { delay, duration, ease: 'easeOut' })
  const from = (v) => (reduce ? false : v)
  return (
    <svg viewBox="0 0 360 440" className="h-full w-full" aria-hidden="true">
      <rect width="360" height="440" className="fill-navy-950" />
      {[0, 25, 50, 75, 100].map((v) => {
        const y = 360 - 2.8 * v
        return (
          <g key={v}>
            <path d={`M24 ${y}H336`} className="stroke-navy-800" strokeWidth="1" strokeDasharray="2 6" />
            <text x="336" y={y - 6} textAnchor="end" className="fill-navy-400 text-[11px] tabular-nums" style={{ fontFamily: 'Inter Variable, sans-serif' }}>{v}%</text>
          </g>
        )
      })}
      {/* gauge */}
      <rect x="296" y="80" width="8" height="280" rx="4" className="fill-navy-800" />
      <motion.rect x="296" width="8" rx="4" className="fill-emerald-400" initial={from({ y: 360, height: 0 })} animate={{ y: top, height: 360 - top }} transition={grow(0.15, 1.1)} />
      {/* soil */}
      <rect y="360" width="360" height="80" className="fill-sand-200" />
      <path d="M0 360H360" className="stroke-sand-400" strokeWidth="2" />
      <ellipse cx="140" cy="384" rx="14" ry="9" className="fill-terracotta-500" />
      {/* stem */}
      <motion.path
        d={`M140 378 C140 330 120 300 138 ${(360 + top) / 2} S160 ${top + 30} 150 ${top}`}
        fill="none"
        className="stroke-emerald-400"
        strokeWidth="4"
        strokeLinecap="round"
        initial={from({ pathLength: 0 })}
        animate={{ pathLength: 1 }}
        transition={grow(0.15, 1.1)}
      />
      {[
        [130, 312, -1, 0.45],
        [146, 262, 1, 0.7],
        [136, 212, -1, 0.95],
      ].filter(([, y]) => y > top + 20).map(([x, y, dir, d]) => (
        <motion.path
          key={y}
          d={dir < 0 ? `M${x} ${y}c-22 0-34-12-34-34 22 0 34 12 34 34z` : `M${x} ${y}c0-22 12-34 34-34 0 22-12 34-34 34z`}
          className={dir < 0 ? 'fill-emerald-500' : 'fill-emerald-300'}
          style={{ transformOrigin: `${x}px ${y}px` }}
          initial={from({ scale: 0, opacity: 0 })}
          animate={{ scale: 1, opacity: 1 }}
          transition={grow(d, 0.28)}
        />
      ))}
      <motion.path d={`M156 ${top}H292`} className="stroke-gold-400" strokeWidth="1.5" strokeDasharray="4 4" initial={from({ opacity: 0 })} animate={{ opacity: 1 }} transition={grow(1.2, 0.25)} />
      <motion.g style={{ transformOrigin: `150px ${top}px` }} initial={from({ scale: 0, rotate: -45 })} animate={{ scale: 1, rotate: 0 }} transition={reduce ? { duration: 0 } : { delay: 1.15, type: 'spring', stiffness: 260, damping: 16 }}>
        <g transform={`translate(150 ${top})`} className="fill-gold-400">
          <rect x="-11" y="-11" width="22" height="22" />
          <rect x="-11" y="-11" width="22" height="22" transform="rotate(45)" />
          <circle r="5" className="fill-navy-950" />
        </g>
      </motion.g>
    </svg>
  )
}

function Stats() {
  const { t } = useTranslation()
  const { data, loading } = useAsync(() => projectService.stats(), [])
  const items = data ? [[formatNumber(data.launched), t('public.landing.stats.launched')], [formatCompactTND(data.raised), t('public.landing.stats.raised')], [formatNumber(data.activeInvestors), t('public.landing.stats.investors')]] : []
  return (
    <div className="mt-10">
      <h2 className="sr-only">{t('public.landing.stats.label')}</h2>
      <dl className="grid grid-cols-3 divide-x divide-ink-200 rtl:divide-x-reverse">
        {loading || !data
          ? [0, 1, 2].map((i) => <div key={i} className="px-3 first:ps-0"><Skeleton className="h-7 w-16" /><Skeleton className="mt-2 h-3 w-20" /></div>)
          : items.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse px-3 first:ps-0 sm:px-5">
                <dt className="mt-1 text-xs text-ink-600 sm:text-sm">{label}</dt>
                <dd className="text-xl font-bold tabular-nums text-navy-900 sm:text-2xl">{value}</dd>
              </div>
            ))}
      </dl>
    </div>
  )
}

function Hero({ top }) {
  const { t } = useTranslation()
  const lead = top?.[0]
  return (
    <section>
      <div className="container-page grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <h1 className="text-4xl leading-[1.08] rtl:leading-[1.3] md:text-6xl">{t('public.landing.hero.title')}</h1>
          <p className="mt-5 max-w-prose text-lg text-ink-700">{t('public.landing.hero.lead')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup/owner" className="btn-owner"><Hammer className="h-4 w-4" aria-hidden />{t('public.landing.hero.ctaOwner')}</Link>
            <Link to="/signup/investor" className="btn-invest"><Radar className="h-4 w-4" aria-hidden />{t('public.landing.hero.ctaInvestor')}</Link>
          </div>
          <Stats />
        </div>

        <div data-tilt className="relative mx-auto w-full max-w-md rounded-[2rem]">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-emerald-400/40 via-navy-400/20 to-terracotta-300/40 blur-2xl" />
          <div dir="ltr" className="relative aspect-[9/11] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-white/20" aria-label={t('public.landing.hero.visual')} role="img">
            <SeedToFunding pct={72} />
            <span className="absolute bottom-[3%] left-[48%] text-sm font-semibold text-sand-900" aria-hidden>{t('public.landing.hero.seed')}</span>
            <span className="absolute left-[6%] top-[8%] flex items-center gap-1.5 text-sm font-semibold text-gold-300" aria-hidden><Khatam className="h-3 w-3 fill-gold-400" />{t('public.landing.hero.goal')}</span>
          </div>
          {lead && (
            <Link data-depth style={{ '--depth': '60px' }} to={`/projects/${lead.id}`} className="absolute -bottom-6 end-4 start-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/75 p-3 shadow-lift backdrop-blur-xl sm:start-10">
              <ProjectLogo project={lead} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-600">{t('public.landing.hero.liveNow')}</p>
                <p className="truncate font-semibold text-navy-900">{lead.name}</p>
                <div className="mt-1"><FundingProgress project={lead} /></div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

function Sides() {
  const { t } = useTranslation()
  const points = (side, icon) => (
    <ul className="mt-6 space-y-3">
      {['p1', 'p2', 'p3'].map((k) => (
        <li key={k} className="flex items-start gap-3">
          <Check className={`mt-0.5 h-5 w-5 shrink-0 ${icon}`} aria-hidden />
          <span>{t(`public.landing.sides.${side}.${k}`)}</span>
        </li>
      ))}
    </ul>
  )
  return (
    <section className="container-page py-16 md:py-24">
      <h2 className="max-w-2xl text-3xl md:text-4xl">{t('public.landing.sides.title')}</h2>
      <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.05fr]">
        <Reveal className="rounded-[2rem] bg-sand-100 p-6 text-ink-800 md:p-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-600 text-white"><Hammer className="h-6 w-6" aria-hidden /></span>
          <h3 className="mt-5 text-2xl">{t('public.landing.sides.owner.title')}</h3>
          <p className="mt-2 text-ink-700">{t('public.landing.sides.owner.text')}</p>
          {points('owner', 'text-terracotta-600')}
          <Link to="/signup/owner" className="btn-owner mt-8">{t('public.landing.sides.owner.cta')}</Link>
        </Reveal>
        <Reveal delay={0.06} className="on-dark rounded-xl bg-navy-950 p-6 text-navy-100 md:p-10 lg:mt-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-400 text-navy-950"><Radar className="h-6 w-6" aria-hidden /></span>
          <h3 className="mt-5 text-2xl text-white">{t('public.landing.sides.investor.title')}</h3>
          <p className="mt-2 text-navy-200">{t('public.landing.sides.investor.text')}</p>
          {points('investor', 'text-emerald-400')}
          <Link to="/signup/investor" className="btn mt-8 bg-emerald-400 text-navy-950 hover:bg-emerald-300">{t('public.landing.sides.investor.cta')}</Link>
        </Reveal>
      </div>
    </section>
  )
}

function LiveStrip({ top, loading }) {
  const { t } = useTranslation()
  return (
    <section className="border-y border-ink-100 bg-white py-16 md:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl">{t('public.landing.live.title')}</h2>
            <p className="mt-2 text-ink-600">{t('public.landing.live.text')}</p>
          </div>
          <Link to="/explore" className="btn-outline">{t('public.landing.live.all')}<ArrowRight className="flip-x h-4 w-4" aria-hidden /></Link>
        </div>
        <ol className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
          {loading || !top
            ? <CardSkeletons count={3} className="h-36 min-w-[16rem]" />
            : top.map((p) => {
                const sector = sectorById(p.sector)
                return (
                  <li key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] md:w-auto">
                    <Link data-tilt to={`/projects/${p.id}`} className="flex h-full flex-col gap-4 rounded-2xl border border-ink-100 p-4 transition-colors duration-200 hover:border-navy-300">
                      <div className="flex items-start gap-3">
                        <ProjectLogo project={p} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-navy-900">{p.name}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-600"><SectorIcon name={sector?.icon} className="h-3.5 w-3.5" />{pick(sector?.label)}</p>
                        </div>
                        <span className="pill bg-navy-50 tabular-nums text-navy-800">{t('public.landing.live.rank', { rank: p.rank })}</span>
                      </div>
                      <FundingProgress project={p} />
                    </Link>
                  </li>
                )
              })}
        </ol>
      </div>
    </section>
  )
}

function Steps() {
  const { t } = useTranslation()
  return (
    <section className="container-page py-16 md:py-24">
      <h2 className="text-3xl md:text-4xl">{t('public.landing.steps.title')}</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        {['s1', 's2', 's3'].map((s, i) => (
          <li key={s} className="relative border-t-2 border-navy-900 pt-5">
            <span className="text-5xl font-bold tabular-nums text-navy-900/15" aria-hidden>{i + 1}</span>
            <h3 className="mt-2 text-xl">{t(`public.landing.steps.${s}.title`)}</h3>
            <p className="mt-2 text-ink-600">{t(`public.landing.steps.${s}.text`)}</p>
          </li>
        ))}
      </ol>
      <Link to="/how-it-works" className="btn-ghost -ms-5 mt-8">{t('public.landing.steps.more')}<ArrowRight className="flip-x h-4 w-4" aria-hidden /></Link>
    </section>
  )
}

function PlansTeaser() {
  const { t } = useTranslation()
  return (
    <section className="bg-sand-50/40 py-16 md:py-24">
      <div className="container-page">
        <h2 className="text-3xl md:text-4xl">{t('public.landing.plans.title')}</h2>
        <p className="mt-3 max-w-prose text-ink-600">{t('public.landing.plans.text')}</p>
        <div className="mt-8"><PlanCards /></div>
        <Link to="/pricing" className="btn-ghost -ms-5 mt-4">{t('public.landing.plans.more')}<ArrowRight className="flip-x h-4 w-4" aria-hidden /></Link>
      </div>
    </section>
  )
}

function Trust() {
  const { t } = useTranslation()
  return (
    <section className="container-page py-16 md:py-24">
      <div className="grid items-center gap-10 rounded-[2rem] border border-ink-100 p-6 md:p-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white"><ShieldCheck className="h-6 w-6" aria-hidden /></span>
          <h2 className="mt-5 text-3xl">{t('public.landing.trust.title')}</h2>
          <p className="mt-3 max-w-prose text-ink-700">{t('public.landing.trust.text')}</p>
          <Link to="/legalisation" className="btn-primary mt-6">{t('public.landing.trust.cta')}</Link>
        </div>
        <figure>
          <figcaption className="text-sm text-ink-600">{t('public.landing.trust.idLabel')}</figcaption>
          <div dir="ltr" className="mt-3 flex gap-1 sm:gap-1.5">
            {'0000120H'.split('').map((c, i) => (
              <span key={i} className={`flex h-12 flex-1 items-center justify-center rounded-lg text-xl font-bold tabular-nums sm:h-14 sm:text-2xl ${i === 7 ? 'bg-gold-400 text-navy-950' : 'bg-navy-50 text-navy-900'}`}>{c}</span>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-emerald-700"><BadgeCheck className="h-4 w-4" aria-hidden />{t('public.rne.id.why1')}</p>
        </figure>
      </div>
    </section>
  )
}

function FinalCta() {
  const { t } = useTranslation()
  return (
    <section className="bg-navy-950 py-16 text-navy-100 on-dark md:py-24">
      <div className="container-page">
        <Khatam className="h-8 w-8 fill-gold-400" />
        <h2 className="mt-5 max-w-2xl text-4xl text-white md:text-5xl">{t('public.landing.final.title')}</h2>
        <p className="mt-3 max-w-prose text-lg text-navy-200">{t('public.landing.final.text')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/signup/owner" className="btn-owner">{t('public.landing.hero.ctaOwner')}</Link>
          <Link to="/signup/investor" className="btn bg-emerald-400 text-navy-950 hover:bg-emerald-300">{t('public.landing.hero.ctaInvestor')}</Link>
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const { t } = useTranslation()
  usePageTitle(t('pages.landing.title'))
  const { data: top, loading } = useAsync(() => projectService.getTop(6), [])
  return (
    <>
      <Hero top={top} />
      <Sides />
      <LiveStrip top={top} loading={loading} />
      <Steps />
      <PlansTeaser />
      <Trust />
      <FinalCta />
    </>
  )
}
