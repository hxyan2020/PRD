import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  LANG_LABEL,
  isZhLang,
  messages,
  toLarkLang,
  type AppLang,
} from './messages'

const STORAGE_KEY = 'xauusd-monitor-lang'

type LocaleCtx = {
  lang: AppLang
  setLang: (lang: AppLang) => void
  t: (key: string) => string
  /** Replace `{name}` placeholders in a translated string. */
  tf: (key: string, vars: Record<string, string | number>) => string
  langLabel: typeof LANG_LABEL
  zh: boolean
  larkLang: 'en' | 'zh-Hans' | 'zh-Hant'
}

const Ctx = createContext<LocaleCtx | null>(null)

function readLang(): AppLang {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'en' || v === 'zh-Hans' || v === 'zh-Hant') return v
    // Legacy: older builds only had EN / 繁中
    if (v === 'zh') return 'zh-Hans'
  } catch {
    /* ignore */
  }
  return 'en'
}

function translate(lang: AppLang, key: string): string {
  return (
    messages[lang][key] ??
    (lang === 'zh-Hans' ? messages['zh-Hant'][key] : undefined) ??
    messages.en[key] ??
    key
  )
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => readLang())

  const setLang = (next: AppLang) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    document.documentElement.lang =
      lang === 'zh-Hans' ? 'zh-Hans' : lang === 'zh-Hant' ? 'zh-Hant' : 'en'
  }, [lang])

  const value = useMemo<LocaleCtx>(() => {
    const t = (key: string) => translate(lang, key)
    return {
      lang,
      setLang,
      t,
      tf: (key, vars) => {
        let s = t(key)
        for (const [k, v] of Object.entries(vars)) {
          s = s.replaceAll(`{${k}}`, String(v))
        }
        return s
      },
      langLabel: LANG_LABEL,
      zh: isZhLang(lang),
      larkLang: toLarkLang(lang),
    }
  }, [lang])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLocale() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLocale requires LocaleProvider')
  return ctx
}
