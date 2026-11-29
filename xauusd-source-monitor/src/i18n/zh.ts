import { isZh, type AppLang } from './messages'
import { normalizeZhScript, toHans, toHant } from './zhScript'

/**
 * Pick Chinese vs English content for bilingual fields.
 * Stored `*.zh` blobs may mix 简体 / 繁體 — always normalize to the active UI script.
 */
export function zhField(lang: AppLang, zh: string, en: string): string {
  if (!isZh(lang)) return en
  const src = (zh || '').trim() ? zh : en
  return normalizeZhScript(src, lang)
}

/** Localize an inline Traditional Chinese string for the active UI lang. */
export function zhUi(lang: AppLang, hant: string, hans?: string): string {
  if (lang === 'zh-Hans') return hans ?? toHans(hant)
  if (lang === 'zh-Hant') return normalizeZhScript(hant, 'zh-Hant')
  return hant
}

/** Localize an inline Simplified Chinese string for the active UI lang. */
export function zhFromHans(lang: AppLang, hans: string): string {
  if (lang === 'zh-Hant') return toHant(hans)
  return hans
}

export { isZh, normalizeZhScript, toHans, toHant }
export type { AppLang }
