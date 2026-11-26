import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Sprout, UtensilsCrossed, Palmtree, Cpu, Sun, HeartPulse, GraduationCap, Gem, Shirt, Truck, Wallet, Recycle, Circle } from 'lucide-react'
import { ProgressBar } from '../ui'

/** Sets document.title to "<title> · Fekrti". */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} · Fekrti`
  }, [title])
}

const SECTOR_ICONS = { Sprout, UtensilsCrossed, Palmtree, Cpu, Sun, HeartPulse, GraduationCap, Gem, Shirt, Truck, Wallet, Recycle }
export function SectorIcon({ name, className = 'h-4 w-4' }) {
  const Icon = SECTOR_ICONS[name] || Circle
  return <Icon className={className} aria-hidden />
}

/** The 8-point khatam star (two squares). Use sparingly. */
export function Khatam({ className = 'h-4 w-4 fill-gold-400' }) {
  return (
    <svg viewBox="-5 -5 10 10" className={className} aria-hidden="true">
      <rect x="-3.4" y="-3.4" width="6.8" height="6.8" />
      <rect x="-3.4" y="-3.4" width="6.8" height="6.8" transform="rotate(45)" />
    </svg>
  )
}

export const fundedPct = (p) => Math.min(100, Math.round((p.amountRaised / p.amountNeeded) * 100) || 0)

/** Public-safe funding progress: percentage only, no amounts. */
export function FundingProgress({ project, tone = 'emerald', light = false }) {
  const { t } = useTranslation()
  const pct = fundedPct(project)
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className={`font-semibold tabular-nums ${light ? 'text-white' : 'text-navy-900'}`}>{t('public.funded', { pct })}</span>
      </div>
      <ProgressBar value={project.amountRaised} max={project.amountNeeded} tone={tone} label={t('public.fundingOf', { name: project.name })} />
    </div>
  )
}

/** A blurred fake amount: never leaks the real figure to the DOM. */
export function HiddenAmount({ className = '' }) {
  const { t } = useTranslation()
  return (
    <span className={className}>
      <span className="select-none blur-[5px]" aria-hidden="true">000 000 TND</span>
      <span className="sr-only">{t('public.hiddenAmount')}</span>
    </span>
  )
}
