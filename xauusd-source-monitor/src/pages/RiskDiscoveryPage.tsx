import { useMemo } from 'react'
import { useLocale } from '../i18n/locale'
import type { AppLang } from '../i18n/messages'

/** Live CRMP Admin Unknown Risk Discovery (stat/ML candidates → human RO review). */
const CRMP_DISCOVERY_URL = 'https://hxyan2020.github.io/PRD/crmp-admin/admin/discovery/'
const NOTEBOOK_HTML = 'https://hxyan2020.github.io/PRD/risk-discovery/'
const NOTEBOOK_IPYNB = 'https://hxyan2020.github.io/PRD/risk-discovery/risk_discovery.ipynb'
const NOTEBOOK_COLAB =
  'https://colab.research.google.com/drive/1xIEKvbEDWn88zIySa60X3j88M_stKlnP?usp=sharing'

function toCrmpLocale(lang: AppLang): 'en' | 'zh-Hant' {
  return lang === 'en' ? 'en' : 'zh-Hant'
}

export function RiskDiscoveryPage() {
  const { t, lang } = useLocale()

  const src = useMemo(() => {
    const url = new URL(CRMP_DISCOVERY_URL)
    url.searchParams.set('embed', '1')
    url.searchParams.set('locale', toCrmpLocale(lang))
    return url.toString()
  }, [lang])

  return (
    <div className="panel risk-discovery-page">
      <header className="panel-head risk-discovery-head">
        <div>
          <p className="kicker">{t('riskDiscoveryKicker')}</p>
          <h2>{t('riskDiscoveryTitle')}</h2>
          <p className="muted risk-discovery-sub">{t('riskDiscoverySub')}</p>
        </div>
        <div className="risk-discovery-actions">
          <a className="archive-btn" href={NOTEBOOK_HTML} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookHtml')}
          </a>
          <a className="archive-btn" href={NOTEBOOK_IPYNB} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookIpynb')}
          </a>
          <a className="archive-btn" href={NOTEBOOK_COLAB} target="_blank" rel="noreferrer">
            {t('riskDiscoveryNotebookColab')}
          </a>
          <a className="archive-btn" href={CRMP_DISCOVERY_URL} target="_blank" rel="noreferrer">
            {t('riskDiscoveryOpenExternal')}
          </a>
        </div>
      </header>

      <div className="risk-discovery-frame-wrap">
        <iframe
          key={src}
          className="risk-discovery-frame"
          title={t('riskDiscoveryTitle')}
          src={src}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          allow="clipboard-write"
        />
      </div>
    </div>
  )
}
