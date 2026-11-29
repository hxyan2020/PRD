/**
 * Market report news cites must be article pages (not hubs) and not HTTP 404/410.
 * Run: npx tsx scripts/check-market-article-cites.ts
 */
import {
  isLikelyArticleUrl,
  isLikelyNewsLandingUrl,
  resolveNewsArticleCiteUrl,
  shouldPreferNewsArticle,
} from '../src/engine/newsArticleCite.ts'
import {
  citeFallbackUrl,
  isMissingHttpStatus,
  probeCiteHttpStatus,
  resolveCiteUrlOrNull,
} from '../src/engine/hourlyScan.ts'
import { isCiteableSource } from '../api/lark/_lib/market.ts'

const fails: string[] = []

// Heuristics
if (!isLikelyNewsLandingUrl('https://www.reuters.com/markets/commodities/')) {
  fails.push('reuters commodities should be landing')
}
if (!isLikelyNewsLandingUrl('https://www.cnbc.com/gold/')) {
  fails.push('cnbc gold should be landing')
}
if (isLikelyNewsLandingUrl('https://www.kitco.com/charts/gold')) {
  fails.push('kitco charts must NOT be news landing')
}
if (
  !isLikelyArticleUrl(
    'https://www.kitco.com/news/article/2026-10-30/wall-street-abandons-ship-after-gold-sinks-below-3900oz-main-street',
  )
) {
  fails.push('kitco article should look like article')
}
if (shouldPreferNewsArticle('kitco', 'https://www.kitco.com/charts/gold')) {
  fails.push('kitco charts should not prefer news article')
}
if (!shouldPreferNewsArticle('cnbc-gold', 'https://www.cnbc.com/gold/', 'news')) {
  fails.push('cnbc-gold should prefer article')
}

// News must not fall back to hubs
if (citeFallbackUrl('https://www.cnbc.com/gold/', 'cnbc-gold')) {
  fails.push('citeFallbackUrl must not return news landing for cnbc-gold')
}
if (citeFallbackUrl('https://www.reuters.com/markets/', 'reuters-markets')) {
  fails.push('citeFallbackUrl must not return reuters landing')
}

// Kitco charts still get a non-news fallback when deep link 404s
const kitcoChartsFb = citeFallbackUrl('https://www.kitco.com/gold-price', 'gold-api')
if (kitcoChartsFb !== 'https://www.kitco.com/charts/gold') {
  fails.push(`kitco charts fallback=${kitcoChartsFb}`)
}

// isCiteableSource rejects news landings
if (
  isCiteableSource({
    id: 'cnbc-gold',
    captionEn: 'CNBC',
    captionZh: 'CNBC',
    url: 'https://www.cnbc.com/gold/',
    domain: 'cnbc.com',
    logoUrl: '',
    kind: 'news',
    health: 'ok',
    checkedAt: Date.now(),
  })
) {
  fails.push('isCiteableSource must reject cnbc gold landing')
}

// Live: resolve CNBC landing → article, then probe not 404
{
  const resolved = await resolveCiteUrlOrNull(
    'https://www.cnbc.com/gold/',
    'cnbc-gold',
    'news',
  )
  if (!resolved) {
    console.warn('WARN cnbc-gold article resolve returned null (feed/network) — heuristic checks still apply')
  } else {
    if (isLikelyNewsLandingUrl(resolved.url) && !isLikelyArticleUrl(resolved.url)) {
      fails.push(`cnbc resolved to landing: ${resolved.url}`)
    }
    const st = await probeCiteHttpStatus(resolved.url)
    if (isMissingHttpStatus(st)) {
      fails.push(`cnbc article is ${st}: ${resolved.url}`)
    }
    console.log('cnbc_article', resolved.url, 'status', st)
  }
}

// Dead kitco article → feed upgrade or null (never category landing)
{
  const dead =
    'https://www.kitco.com/news/article/1999-01-01/this-page-does-not-exist-ve-risk-desk'
  const article = await resolveNewsArticleCiteUrl('kitco-news', dead)
  if (article && /\/news\/category\//i.test(article.url)) {
    fails.push(`kitco upgrade returned category: ${article.url}`)
  }
  if (article) {
    const st = await probeCiteHttpStatus(article.url)
    if (isMissingHttpStatus(st)) fails.push(`kitco upgraded article ${st}`)
    console.log('kitco_upgrade', article.url, 'status', st)
  } else {
    console.log('kitco_upgrade null (ok — drop cite rather than hub)')
  }
}

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok market-article-cites')
