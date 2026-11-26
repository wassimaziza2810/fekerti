import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '../../services/format'

/**
 * Horizontal bar chart, one series (magnitude). Plain SVG + HTML labels so it flips in RTL.
 * rows: [{ id, label, value, detail? }]. Hover/focus a row to see its detail.
 */
export function BarList({ rows, title, valueLabel }) {
  const { t } = useTranslation()
  const [hover, setHover] = useState(null)
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <ul className="space-y-1" onMouseLeave={() => setHover(null)}>
        {rows.map((r) => {
          const pct = (r.value / max) * 100
          const on = hover === r.id
          return (
            <li
              key={r.id}
              tabIndex={0}
              onMouseEnter={() => setHover(r.id)}
              onFocus={() => setHover(r.id)}
              onBlur={() => setHover(null)}
              aria-label={`${r.label}: ${formatNumber(r.value)} ${valueLabel}${r.detail ? `, ${r.detail}` : ''}`}
              className={`relative grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 outline-none ${on ? 'bg-ink-50' : ''}`}
            >
              <span className="truncate text-sm text-ink-700">{r.label}</span>
              <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-3 w-full overflow-visible" aria-hidden="true">
                <rect x="0" y="0" width="100" height="10" rx="2" className="fill-ink-100" />
                {r.value > 0 && <rect x="0" y="0" width={Math.max(pct, 1.5)} height="10" rx="2" className={on ? 'fill-navy-900' : 'fill-navy-700'} />}
              </svg>
              <span className="w-8 text-end text-sm font-semibold tabular-nums text-ink-900">{formatNumber(r.value)}</span>
              {on && r.detail && (
                <span role="tooltip" className="pointer-events-none absolute -top-9 end-2 z-10 whitespace-nowrap rounded-lg bg-navy-950 px-2.5 py-1.5 text-xs text-white shadow-lg">
                  {r.label}: {r.detail}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <DataTable title={title} head={[t('admin.overview.chartCategory'), valueLabel]} rows={rows.map((r) => [r.label, formatNumber(r.value)])} />
    </figure>
  )
}

/**
 * Status breakdown: one segmented bar (2px surface gaps) + a legend that carries label, count and share,
 * so identity never relies on color alone. segments: [{ id, label, value, tone: 'fill-…', dot: 'bg-…', icon }].
 */
export function SegmentBar({ segments, title }) {
  const { t } = useTranslation()
  const [hover, setHover] = useState(null)
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const gap = 0.6
  const visible = segments.filter((s) => s.value > 0)
  const widths = visible.map((s, i) => Math.max((s.value / total) * 100 - (i < visible.length - 1 ? gap : 0), 0.5))
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, w) => a + w + gap, 0))
  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-8 w-full rtl:-scale-x-100" role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
        {visible.map((s, i) => {
          return <rect key={s.id} x={starts[i]} y="0" width={widths[i]} height="8" rx="1.2" className={`${s.tone} transition-opacity ${hover && hover !== s.id ? 'opacity-40' : ''}`} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} />
        })}
      </svg>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {segments.map((s) => {
          const Icon = s.icon
          return (
            <li key={s.id} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} className={`flex items-center gap-2.5 rounded-xl px-3 py-2 ${hover === s.id ? 'bg-ink-50' : ''}`}>
              <span className={`h-3 w-3 shrink-0 rounded-sm ${s.dot}`} aria-hidden="true" />
              {Icon && <Icon className="h-4 w-4 shrink-0 text-ink-600" aria-hidden />}
              <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{s.label}</span>
              <span className="text-sm font-semibold tabular-nums text-ink-900">{formatNumber(s.value)}</span>
              <span className="w-10 text-end text-xs tabular-nums text-ink-500">{Math.round((s.value / total) * 100)}%</span>
            </li>
          )
        })}
      </ul>
      <DataTable title={title} head={[t('admin.overview.chartCategory'), t('admin.overview.chartCount')]} rows={segments.map((s) => [s.label, formatNumber(s.value)])} />
    </figure>
  )
}

function DataTable({ title, head, rows }) {
  const { t } = useTranslation()
  return (
    <details className="mt-3 text-sm">
      <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-navy-700 underline-offset-2 hover:underline">{t('admin.overview.showTable')}</summary>
      <table className="mt-2 w-full text-start">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr className="border-b border-ink-100 text-ink-600">
            {head.map((h) => <th key={h} scope="col" className="py-1.5 text-start font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-ink-50">
              {r.map((c, i) => <td key={i} className={`py-1.5 ${i ? 'tabular-nums' : ''}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
