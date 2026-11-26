import { useTranslation } from 'react-i18next'
import { usePageTitle } from '../../components/public/shared'
import { formatDate } from '../../services/format'

const UPDATED = '2026-11-01'

/** Terms, privacy and risk documents: short sections with an anchored table of contents. */
export default function LegalPage({ doc = 'terms' }) {
  const { t } = useTranslation()
  usePageTitle(t(`pages.${doc}.title`))
  const sections = t(`public.legal.${doc}.sections`, { returnObjects: true })

  return (
    <article className="container-page grid gap-10 py-12 md:py-16 lg:grid-cols-[15rem_1fr] lg:gap-16">
      <header className="lg:col-span-2">
        <h1 className="text-4xl md:text-5xl">{t(`pages.${doc}.title`)}</h1>
        <p className="mt-3 text-sm text-ink-600">{t('public.legal.updated', { date: formatDate(UPDATED, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        <p className="mt-5 max-w-prose text-lg text-ink-700">{t(`public.legal.${doc}.intro`)}</p>
      </header>

      <nav aria-labelledby="toc-title" className="lg:sticky lg:top-24 lg:self-start">
        <h2 id="toc-title" className="text-sm font-semibold text-ink-600">{t('public.legal.toc')}</h2>
        <ol className="mt-3 space-y-1 border-s border-ink-200">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="-ms-px flex min-h-[40px] items-center gap-2 border-s-2 border-transparent ps-4 text-sm text-ink-700 hover:border-navy-700 hover:text-navy-900">
                <span className="tabular-nums text-ink-400">{i + 1}.</span>{s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="max-w-prose space-y-10">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="scroll-mt-24" aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`} className="text-xl"><span className="me-2 tabular-nums text-ink-400">{i + 1}.</span>{s.title}</h2>
            <p className="mt-3 text-ink-800">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  )
}
