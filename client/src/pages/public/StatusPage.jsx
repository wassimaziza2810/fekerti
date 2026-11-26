import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Compass, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { homeFor } from '../../services/authService'

// Shared by /403 and the 404 catch-all.
export default function StatusPage({ code }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const key = code === 403 ? 'forbidden' : 'notFound'
  const Icon = code === 403 ? Lock : Compass
  useEffect(() => {
    document.title = `${t(`pages.${key}.title`)} · Fekrti`
  }, [t, key])
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-start justify-center py-20">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-white"><Icon aria-hidden /></span>
      <p className="mt-6 text-6xl font-bold tabular-nums text-navy-900/15 md:text-8xl">{code}</p>
      <h1 className="mt-2 text-3xl md:text-4xl">{t(`pages.${key}.title`)}</h1>
      <p className="mt-3 max-w-prose text-lg text-ink-600">{t(`pages.${key}.desc`)}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={user ? homeFor(user.role) : '/'} className="btn-primary">{user ? t('common.goToMySpace') : t('common.backHome')}</Link>
        {!user && <Link to="/explore" className="btn-outline">{t('nav.explore')}</Link>}
      </div>
    </section>
  )
}
