/**
 * OpenCC script helpers — leaf module (no messages import) so Lark/Vercel
 * API routes can normalize 简/繁 without dragging the SPA i18n graph.
 */
import * as OpenCC from 'opencc-js'

export const toHans = OpenCC.Converter({ from: 'tw', to: 'cn' })
export const toHant = OpenCC.Converter({ from: 'cn', to: 'tw' })

export type ZhScriptLang = 'zh-Hans' | 'zh-Hant' | string

/**
 * Force a Chinese string into one script.
 * Mixed 简/繁 blobs (common in scraped Kitco / Yahoo copy) are normalized by
 * collapsing to Hans first, then expanding to Hant when needed.
 */
export function normalizeZhScript(text: string, lang: ZhScriptLang): string {
  if (!text) return text
  if (lang === 'zh-Hans') return toHans(text)
  if (lang === 'zh-Hant') return toHant(toHans(text))
  return text
}
