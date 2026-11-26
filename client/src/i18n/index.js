import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

export const LANGS = ['fr', 'en', 'ar']
const KEY = 'fekrti:lang'
const saved = localStorage.getItem(KEY)

// One file per area: locales/<lng>/<area>.json. `core.json` sits at the root (t('common.x')),
// every other file is nested under its name (owner.json -> t('owner.x')), so areas never collide.
const files = import.meta.glob('./locales/*/*.json', { eager: true, import: 'default' })
const resources = {}
for (const [path, json] of Object.entries(files)) {
  const [, lng, area] = path.match(/locales\/(\w+)\/(\w+)\.json$/)
  const t = (resources[lng] ??= { translation: {} }).translation
  if (area === 'core') Object.assign(t, json)
  else t[area] = json
}

function applyToDocument(lng) {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem(KEY, lng)
}

i18n.use(initReactI18next).init({
  resources,
  lng: LANGS.includes(saved) ? saved : 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
})

applyToDocument(i18n.language)
i18n.on('languageChanged', applyToDocument)

export default i18n
