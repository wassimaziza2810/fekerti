import i18n from '../i18n'

const locale = (lng = i18n.language) => ({ fr: 'fr-TN', en: 'en-GB', ar: 'ar-TN' })[lng] + '-u-nu-latn' // Western digits everywhere

/** Picks the current language from a { fr, en, ar } field (falls back to French, then to the raw value). */
export const pick = (field, lng = i18n.language) => (field && typeof field === 'object' ? (field[lng] ?? field.fr) : field)

export const formatNumber = (n, decimals = 0) => new Intl.NumberFormat(locale(), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n)

/** decimals: 3 for exact amounts with millimes (fees, payments), 0 elsewhere. */
export const formatTND = (n, { decimals = 0 } = {}) => `${formatNumber(n, decimals)} ${i18n.language === 'ar' ? 'د.ت' : 'TND'}`

export const formatCompactTND = (n) =>
  `${new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n)} ${i18n.language === 'ar' ? 'د.ت' : 'TND'}`

export const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat(locale(), opts).format(new Date(iso))

export const timeAgo = (iso) => {
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' })
  const s = (new Date(iso) - Date.now()) / 1000
  for (const [unit, sec] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) {
    if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), unit)
  }
  return rtf.format(0, 'minute')
}
