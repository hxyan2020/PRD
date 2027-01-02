import { useMemo } from 'react'
import { useLocale } from '../i18n/locale'
import type { AppLang } from '../i18n/messages'

const LP_SCANNER_ORIGIN = 'https://lp-scanner.vercel.app'

function toLpLocale(lang: AppLang): 'en' | 'zh-CN' {
  return lang === 'en' ? 'en' : 'zh-CN'
}

export function LpQualityPage() {
  const { t, lang } = useLocale()

  const src = useMemo(() => {
    const url = new URL(LP_SCANNER_ORIGIN)
    url.searchParams.set('embed', '1')
    url.searchParams.set('locale', toLpLocale(lang))
    return url.toString()
  }, [lang])

  return (
    <div className="panel lp-quality-page">
      <header className="panel-head lp-quality-head">
        <div>
          <p className="kicker">{t('lpQualityKicker')}</p>
          <h2>{t('lpQualityTitle')}</h2>
          <p className="muted lp-quality-sub">{t('lpQualitySub')}</p>
        </div>
        <a
          className="archive-btn"
          href={LP_SCANNER_ORIGIN}
          target="_blank"
          rel="noreferrer"
        >
          {t('lpQualityOpenExternal')}
        </a>
      </header>

      <div className="lp-quality-frame-wrap">
        <iframe
          key={src}
          className="lp-quality-frame"
          title={t('lpQualityTitle')}
          src={src}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          allow="clipboard-write"
        />
      </div>
    </div>
  )
}
