import type { Locale } from "@/lib/types";
import { toTraditionalChinese } from "@/lib/i18n/s2t";

export { toTraditionalChinese } from "@/lib/i18n/s2t";

export const LOCALES: Locale[] = ["en", "zh-CN", "zh-TW"];

export function isZh(locale: Locale): boolean {
  return locale === "zh-CN" || locale === "zh-TW";
}

export function dateLocale(locale: Locale): string {
  if (locale === "zh-TW") return "zh-TW";
  if (locale === "zh-CN") return "zh-CN";
  return "en-SG";
}

/**
 * Pick EN / 简中 / 繁中 copy. When zhTW is omitted, 简中 is converted to Taiwan Traditional.
 */
export function localeText(locale: Locale, en: string, zhCN: string, zhTW?: string): string {
  if (locale === "zh-TW") return zhTW ?? toTraditionalChinese(zhCN);
  if (locale === "zh-CN") return zhCN;
  return en;
}

/** Localize a Chinese-only string for the active locale (no-op for EN callers — pass through CN/TW). */
export function zhForLocale(locale: Locale, zhCN: string, zhTW?: string): string {
  if (locale === "zh-TW") return zhTW ?? toTraditionalChinese(zhCN);
  return zhCN;
}

export function localeList(locale: Locale, en: string[], zhCN: string[], zhTW?: string[]): string[] {
  if (locale === "zh-TW") return zhTW ?? zhCN.map((s) => toTraditionalChinese(s));
  if (locale === "zh-CN") return zhCN;
  return en;
}

/** Deep-convert simplified Chinese strings for zh-TW payloads (ASCII / already-traditional left intact). */
export function traditionalizeDeep<T>(value: T): T {
  if (typeof value === "string") return toTraditionalChinese(value) as T;
  if (Array.isArray(value)) return value.map((item) => traditionalizeDeep(item)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      out[key] = traditionalizeDeep(child);
    }
    return out as T;
  }
  return value;
}

/** Cycle EN → 简中 → 繁中 → EN */
export function cycleLocale(locale: Locale): Locale {
  if (locale === "en") return "zh-CN";
  if (locale === "zh-CN") return "zh-TW";
  return "en";
}

/** Label for the language toggle (shows the next locale). */
export function nextLocaleLabel(locale: Locale): string {
  if (locale === "en") return "简中";
  if (locale === "zh-CN") return "繁中";
  return "EN";
}

export function parseStoredLocale(value: string | null | undefined): Locale | null {
  if (value === "en" || value === "zh-CN" || value === "zh-TW") return value;
  return null;
}

export function detectBrowserLocale(lang: string): Locale {
  const lower = lang.toLowerCase();
  if (lower.startsWith("zh-tw") || lower.startsWith("zh-hk") || lower.startsWith("zh-hant")) {
    return "zh-TW";
  }
  if (lower.startsWith("zh")) return "zh-CN";
  return "en";
}
