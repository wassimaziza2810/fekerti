import { useTranslation } from 'react-i18next'
import { LANGS } from '../i18n'
import { useAuth } from '../context/AuthContext'
import { userService } from '../services/userService'

const SHORT = { fr: 'FR', en: 'EN', ar: 'ع' }

export default function LanguageSwitcher({ light = false }) {
  const { t, i18n } = useTranslation()
  const { user, updateUser } = useAuth()

  const choose = (lng) => {
    i18n.changeLanguage(lng)
    if (user && user.preferredLanguage !== lng) userService.updateMe({ preferredLanguage: lng }).then(updateUser).catch(() => {})
  }

  return (
    <div role="group" aria-label={t('lang.label')} className={`inline-flex rounded-full p-0.5 ${light ? 'bg-white/10' : 'bg-ink-100'}`}>
      {LANGS.map((lng) => {
        const active = i18n.language === lng
        return (
          <button
            key={lng}
            type="button"
            lang={lng}
            onClick={() => choose(lng)}
            aria-pressed={active}
            aria-label={t(`lang.${lng}`)}
            className={`min-h-[36px] min-w-[40px] rounded-full px-2 text-sm font-semibold transition-colors duration-200 ${
              active ? (light ? 'bg-white text-navy-900' : 'bg-navy-900 text-white') : light ? 'text-white/80 hover:text-white' : 'text-ink-600 hover:text-navy-900'
            }`}
          >
            {SHORT[lng]}
          </button>
        )
      })}
    </div>
  )
}
