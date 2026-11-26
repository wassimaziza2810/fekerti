// Generated SVG logo from project.logo = { shape, tone } + the name's initials. Uploaded logos (logoDataUrl) win.
const TONES = {
  navy: ['fill-navy-900', 'fill-navy-300', 'text-white'],
  emerald: ['fill-emerald-600', 'fill-emerald-300', 'text-white'],
  terracotta: ['fill-terracotta-600', 'fill-terracotta-300', 'text-white'],
  sand: ['fill-sand-200', 'fill-sand-400', 'text-sand-900'],
  gold: ['fill-gold-300', 'fill-gold-500', 'text-navy-900'],
}
const SHAPES = {
  leaf: 'M32 6C14 10 6 24 8 46c18-2 34-12 36-34 0-2-1-4-2-6zM12 52l20-20',
  hex: 'M32 6l22 13v26L32 58 10 45V19z',
  star: 'M32 4l7 17 17-7-7 17 17 7-17 7 7 17-17-7-7 17-7-17-17 7 7-17-17-7 17-7-7-17 17 7z',
  circle: 'M32 6a26 26 0 1 0 0.01 0z',
  drop: 'M32 4C22 20 12 30 12 40a20 20 0 0 0 40 0C52 30 42 20 32 4z',
  arch: 'M10 58V30a22 22 0 0 1 44 0v28z',
  wave: 'M6 22c9-8 17-8 26 0s17 8 26 0v36H6z',
  spark: 'M32 4l6 22 22 6-22 6-6 22-6-22-22-6 22-6z',
}
const SIZES = { xs: 'h-8 w-8 rounded-lg', sm: 'h-10 w-10 rounded-xl', md: 'h-14 w-14 rounded-2xl', lg: 'h-20 w-20 rounded-2xl', xl: 'h-28 w-28 rounded-3xl' }

export default function ProjectLogo({ project, size = 'md', className = '' }) {
  const { shape = 'circle', tone = 'navy' } = project.logo || {}
  const [bg, accent, text] = TONES[tone] || TONES.navy
  const initials = project.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  if (project.logoDataUrl) return <img src={project.logoDataUrl} alt="" className={`${SIZES[size]} shrink-0 bg-white object-cover ${className}`} />
  return (
    <svg viewBox="0 0 64 64" className={`${SIZES[size]} shrink-0 overflow-hidden ${className}`} aria-hidden="true">
      <rect width="64" height="64" className={tone === 'sand' || tone === 'gold' ? 'fill-white' : 'fill-ink-50'} />
      <path d={SHAPES[shape] || SHAPES.circle} className={`${accent} opacity-40`} transform="translate(10 -6) scale(0.9)" />
      <path d={SHAPES[shape] || SHAPES.circle} className={bg} transform="translate(6 6) scale(0.82)" />
      <text x="32" y="38" textAnchor="middle" className={`${text} fill-current text-[17px] font-bold`} style={{ fontFamily: 'Inter Variable, sans-serif' }}>
        {initials}
      </text>
    </svg>
  )
}

/** Wide cover band for project detail pages, from the same shape + tone. */
export function ProjectCover({ project, className = '' }) {
  const { shape = 'circle', tone = 'navy' } = project.logo || {}
  const [bg, accent] = TONES[tone] || TONES.navy
  return (
    <svg viewBox="0 0 640 200" preserveAspectRatio="xMidYMid slice" className={`w-full ${className}`} aria-hidden="true">
      <rect width="640" height="200" className={bg} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={SHAPES[shape] || SHAPES.circle} className={`${accent} opacity-25`} transform={`translate(${i * 120 - 20} ${i % 2 ? 90 : 10}) scale(${1.4 + (i % 3) * 0.5})`} />
      ))}
    </svg>
  )
}
