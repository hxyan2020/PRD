import { Link } from 'react-router-dom'
import { getFlashcardFields } from '../data/flashcards'
import { useLanguage } from '../i18n/LanguageContext'

export function Flashcards() {
  const { lang, t } = useLanguage()
  const fields = getFlashcardFields()

  return (
    <div className="page flashcards-page">
      <header className="page-header">
        <p className="eyebrow">{t('flashcardsEyebrow')}</p>
        <h1 className="page-title">{t('flashcardsTitle')}</h1>
        <p className="section-lede">{t('flashcardsLede')}</p>
      </header>

      <section className="flashcard-field-grid" aria-label={t('flashcardsTitle')}>
        {fields.map((field) => {
          const title = lang === 'zh' ? field.titleZh : field.titleEn
          const blurb = lang === 'zh' ? field.blurbZh : field.blurbEn
          const ready = field.cards.length
          const countLabel = t('flashcardsCount', {
            ready,
            total: field.targetCount,
          })

          const themeClass = `theme-${field.theme}`

          if (!field.available) {
            return (
              <div
                key={field.id}
                className={`flashcard-field-card is-locked ${themeClass}`}
                aria-disabled="true"
              >
                <p className="flashcard-field-kicker">{t('flashcardsComingSoon')}</p>
                <h2>{title}</h2>
                <p>{blurb}</p>
                <span className="flashcard-field-meta">{countLabel}</span>
              </div>
            )
          }

          return (
            <Link
              key={field.id}
              to={`/flashcards/${field.id}`}
              className={`flashcard-field-card is-available ${themeClass}`}
            >
              <p className="flashcard-field-kicker">{t('flashcardsReady')}</p>
              <h2>{title}</h2>
              <p>{blurb}</p>
              <span className="flashcard-field-meta">{countLabel}</span>
              <span className="flashcard-field-cta">{t('flashcardsOpenDeck')}</span>
            </Link>
          )
        })}
      </section>
    </div>
  )
}
