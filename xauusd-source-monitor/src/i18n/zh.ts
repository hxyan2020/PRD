import * as OpenCC from 'opencc-js'
import { isZh, type AppLang } from './messages'

const toHans = OpenCC.Converter({ from: 'tw', to: 'cn' })
const toHant = OpenCC.Converter({ from: 'cn', to: 'tw' })

/**
 * Force a Chinese string into one script.
 * Mixed 简/繁 blobs (common in scraped Kitco / Yahoo copy) are normalized by
 * collapsing to Hans first, then expanding to Hant when needed.
 */
export function normalizeZhScript(
  text: string,
  lang: AppLang | 'zh-Hans' | 'zh-Hant',
): string {
  if (!text) return text
  if (lang === 'zh-Hans') return toHans(text)
  if (lang === 'zh-Hant') return toHant(toHans(text))
  return text
}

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

export { isZh, toHans, toHant }
export type { AppLang }
