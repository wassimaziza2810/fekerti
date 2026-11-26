import { useTranslation } from 'react-i18next'
import { Upload, Trash2, FileText } from 'lucide-react'

// ID document picker shared by the Launch pad and the verification page. Files stay in memory until the upload.

/** A PDF is kept as is (5 MB max); the server checks its real type. */
export function readPdf(file) {
  return new Promise((resolve, reject) => {
    if (file.type !== 'application/pdf' || file.size > 5 * 1024 * 1024) return reject(new Error('file'))
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })
}

/** Reads an image in the browser and downsizes it (re-encoding also drops photo metadata). */
export function readImage(file, maxSide, type = 'image/jpeg') {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) return reject(new Error('file'))
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL(type, 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}


/** One ID side: drop zone, then a preview (image or PDF) with replace/remove. */
export default function FileDrop({ id, label, value, onChange, error, onError, alt, flagged = false }) {
  const { t } = useTranslation()
  const pickFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      onChange(file.type === 'application/pdf' ? await readPdf(file) : await readImage(file, 1600))
      onError(null)
    } catch {
      onError(t('owner.errors.file'))
    }
  }
  return (
    <div>
      <p className="label" id={`${id}-label`}>{label}</p>
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={pickFile} aria-labelledby={`${id}-label`} aria-describedby={error ? `${id}-err` : undefined} />
      {value ? (
        <div className="overflow-hidden rounded-2xl ring-1 ring-sand-200">
          {value.startsWith('data:application/pdf') ? (
            <div className="flex aspect-[1.6] w-full flex-col items-center justify-center gap-2 bg-sand-100 text-navy-900">
              <FileText className="h-10 w-10 text-terracotta-600" aria-hidden />
              <span className="text-sm font-semibold">{t('owner.launch.identity.pdf')}</span>
            </div>
          ) : (
            <img src={value} alt={t('owner.launch.identity.previewAlt', { name: alt })} className="aspect-[1.6] w-full bg-sand-100 object-cover" />
          )}
          <div className="flex gap-2 bg-white p-2">
            <label htmlFor={id} className="btn-ghost flex-1 cursor-pointer">
              <Upload className="h-4 w-4" aria-hidden />
              {t('owner.launch.identity.replace')}
            </label>
            <button type="button" onClick={() => onChange(null)} className="btn-ghost flex-1 text-terracotta-700">
              <Trash2 className="h-4 w-4" aria-hidden />
              {t('owner.launch.identity.remove')}
            </button>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className={`flex aspect-[1.6] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center transition-colors hover:bg-sand-100 ${error ? 'border-terracotta-500 bg-terracotta-50' : flagged ? 'border-gold-500 bg-gold-50' : 'border-sand-300 bg-sand-50'}`}>
          <Upload className="h-6 w-6 text-terracotta-600" aria-hidden />
          <span className="font-semibold text-navy-900">{t('owner.launch.identity.drop')}</span>
          <span className="text-xs text-ink-600">{t('owner.launch.identity.dropHint')}</span>
        </label>
      )}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  )
}
