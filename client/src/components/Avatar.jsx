const SIZES = { xs: 'h-8 w-8 text-xs', sm: 'h-10 w-10 text-sm', md: 'h-12 w-12 text-base', lg: 'h-16 w-16 text-xl', xl: 'h-24 w-24 text-3xl' }
const TONES = ['bg-navy-100 text-navy-800', 'bg-emerald-100 text-emerald-800', 'bg-sand-200 text-sand-900', 'bg-terracotta-100 text-terracotta-800', 'bg-gold-100 text-sand-900']

export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export default function Avatar({ name = '', src, size = 'md', className = '' }) {
  const tone = TONES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % TONES.length]
  if (src) return <img src={src} alt="" className={`${SIZES[size]} shrink-0 rounded-full object-cover ${className}`} />
  return (
    <span aria-hidden="true" className={`${SIZES[size]} ${tone} inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${className}`}>
      {initials(name)}
    </span>
  )
}
