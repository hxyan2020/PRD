/**
 * Upgrade market-report news cites from section/landing pages to a specific
 * article URL, and refuse to quote when the article is HTTP 404/410.
 *
 * Keep HTTP probe local (do not import hourlyScan — that module imports us).
 */

type FeedKind = 'rss' | 'html' | 'fed-json'

function isMissingHttpStatus(status: number | null | undefined): boolean {
  return status === 404 || status === 410
}

async function probeCiteHttpStatus(url: string, timeoutMs = 8000): Promise<number | null> {
  const target = (url || '').trim()
  if (!/^https?:\/\//i.test(target)) return null
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), timeoutMs)
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (compatible; VE-RiskDesk/1.0; +https://vex-llm-proxy.vercel.app)',
      Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
    }
    let res = await fetch(target, {
      method: 'HEAD',
      redirect: 'follow',
      signal: ctrl.signal,
      headers,
      cache: 'no-store',
    })
    if (res.status === 405 || res.status === 501 || res.status === 403) {
      res = await fetch(target, {
        method: 'GET',
        redirect: 'follow',
        signal: ctrl.signal,
        headers,
        cache: 'no-store',
      })
    }
    clearTimeout(timer)
    return res.status
  } catch {
    return null
  }
}

type NewsFeed = {
  kind: FeedKind
  url: string
}

/** Map SOURCE_CATALOG / daily fixed ids → machine-readable article feeds. */
export const NEWS_ARTICLE_FEEDS: Record<string, NewsFeed> = {
  'cnbc-gold': {
    kind: 'rss',
    url: 'https://www.cnbc.com/id/20910258/device/rss/rss.html',
  },
  'cnbc-markets': {
    kind: 'rss',
    url: 'https://www.cnbc.com/id/100727362/device/rss/rss.html',
  },
  'marketwatch-gold': {
    kind: 'rss',
    url: 'https://feeds.marketwatch.com/marketwatch/topstories/',
  },
  'investing-gold': {
    kind: 'rss',
    url: 'https://www.investing.com/rss/news_25.rss',
  },
  'ft-commodities': {
    kind: 'rss',
    url: 'https://www.ft.com/commodities?format=rss',
  },
  'ft-markets': {
    kind: 'rss',
    url: 'https://www.ft.com/markets?format=rss',
  },
  'coindesk-markets': {
    kind: 'rss',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
  },
  'kitco-news': {
    kind: 'html',
    url: 'https://www.kitco.com/news/category/metals',
  },
  'kitco-survey': {
    kind: 'html',
    url: 'https://www.kitco.com/news/category/metals',
  },
  'kitco-opinion-1': {
    kind: 'html',
    url: 'https://www.kitco.com/news/category/metals',
  },
  'kitco-opinion-2': {
    kind: 'html',
    url: 'https://www.kitco.com/news/category/metals',
  },
  'kitco-opinion-3': {
    kind: 'html',
    url: 'https://www.kitco.com/news/category/metals',
  },
  'fed-press': {
    kind: 'fed-json',
    url: 'https://www.federalreserve.gov/json/ne-press.json',
  },
  'reuters-gold': {
    kind: 'html',
    url: 'https://www.reuters.com/markets/commodities/',
  },
  'reuters-markets': {
    kind: 'html',
    url: 'https://www.reuters.com/markets/',
  },
  'bloomberg-gold': {
    kind: 'html',
    url: 'https://www.bloomberg.com/markets/commodities',
  },
  'bloomberg-markets': {
    kind: 'html',
    url: 'https://www.bloomberg.com/markets',
  },
  'wsj-markets': {
    kind: 'html',
    url: 'https://www.wsj.com/finance/markets',
  },
  'ap-business': {
    kind: 'rss',
    url: 'https://rsshub.app/apnews/topics/business',
  },
  'caixin-global': {
    kind: 'html',
    url: 'https://www.caixinglobal.com/',
  },
  'decrypt-news': {
    kind: 'rss',
    url: 'https://decrypt.co/feed',
  },
  'theblock-latest': {
    kind: 'html',
    url: 'https://www.theblock.co/latest',
  },
  'cointelegraph-markets': {
    kind: 'rss',
    url: 'https://cointelegraph.com/rss/tag/markets',
  },
}

const LANDING_PATH_RE =
  /\/(markets|commodities|gold|latest|news|category|tag|tags|topics|finance)\/?$/i
const LANDING_HOST_ROOT_RE =
  /^https?:\/\/(?:www\.)?(?:reuters|bloomberg|cnbc|ft|wsj|kitco|coindesk|caixinglobal|decrypt|theblock|cointelegraph|apnews|asia\.nikkei)\.[^/]+\/?$/i

/** Section hubs / publisher roots — not a specific article. */
export function isLikelyNewsLandingUrl(url: string): boolean {
  const u = (url || '').trim()
  if (!/^https?:\/\//i.test(u)) return false
  if (LANDING_HOST_ROOT_RE.test(u.replace(/\?.*$/, ''))) return true
  try {
    const path = new URL(u).pathname.replace(/\/+$/, '') || '/'
    // Instrument / chart / quote UIs are not news landings.
    if (
      /\/(charts?|trade|futures|quote|investing\/future|gold-price|prices-and-data)\b/i.test(
        path,
      )
    ) {
      return false
    }
    if (path === '/' || path === '') return true
    if (LANDING_PATH_RE.test(path)) return true
    // Short section paths: /markets/commodities
    const parts = path.split('/').filter(Boolean)
    if (parts.length <= 2 && !/article|story|\d{4}/i.test(path)) return true
  } catch {
    return false
  }
  return false
}

/** Heuristic: looks like a specific story / press release URL. */
export function isLikelyArticleUrl(url: string): boolean {
  const u = (url || '').trim()
  if (!/^https?:\/\//i.test(u)) return false
  if (isLikelyNewsLandingUrl(u)) return false
  if (/\/article\/|\/story\/|\/video\/|\/pressrelease|\/news\/article\//i.test(u)) {
    return true
  }
  if (/\/\d{4}[\/-]\d{2}[\/-]\d{2}\//.test(u)) return true
  try {
    const path = new URL(u).pathname
    const parts = path.split('/').filter(Boolean)
    const last = parts[parts.length - 1] || ''
    // Long slug after a few path segments
    if (parts.length >= 3 && last.length >= 24) return true
    if (parts.length >= 2 && /-[a-z0-9]{5,}$/i.test(last) && last.length >= 20) {
      return true
    }
  } catch {
    return false
  }
  return false
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

async function fetchText(url: string, timeoutMs = 8000): Promise<string | null> {
  try {
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'VE-Risk-Copilot/1.0 (+market-cites)',
        Accept: 'application/rss+xml, application/xml, text/xml, text/html, application/json, */*',
      },
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
      redirect: 'follow',
    })
    if (!r.ok) return null
    return await r.text()
  } catch {
    return null
  }
}

function parseRssArticleUrls(xml: string): string[] {
  const out: string[] = []
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []
  for (const block of blocks.slice(0, 16)) {
    const linkM =
      block.match(/<link><!\[CDATA\[([\s\S]*?)\]\]><\/link>/i) ||
      block.match(/<link>([\s\S]*?)<\/link>/i) ||
      block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i)
    let url = decodeXmlEntities((linkM?.[1] || '').trim())
    if (!/^https?:\/\//i.test(url)) continue
    out.push(url)
  }
  return out
}

function parseHtmlArticleUrls(html: string, baseUrl: string): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const re = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) && out.length < 24) {
    let href = m[1]!.trim()
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) continue
    try {
      href = new URL(href, baseUrl).toString()
    } catch {
      continue
    }
    if (!isLikelyArticleUrl(href)) continue
    const key = href.replace(/[?#].*$/, '').toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(href)
  }
  return out
}

function parseFedPressUrls(jsonText: string): string[] {
  try {
    const data = JSON.parse(jsonText) as {
      item?: Array<{ link?: string }>
    }
    const items = Array.isArray(data?.item) ? data.item : []
    return items
      .map((it) => {
        const link = String(it?.link || '').trim()
        if (!link) return ''
        return link.startsWith('http')
          ? link
          : `https://www.federalreserve.gov${link}`
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

async function collectCandidateArticles(
  feed: NewsFeed,
): Promise<string[]> {
  const text = await fetchText(feed.url)
  if (!text) return []
  if (feed.kind === 'rss') return parseRssArticleUrls(text)
  if (feed.kind === 'fed-json') return parseFedPressUrls(text)
  return parseHtmlArticleUrls(text, feed.url)
}

/**
 * Pick the first candidate article URL that is not HTTP 404/410.
 */
export async function pickLiveArticleUrl(
  candidates: string[],
  maxProbe = 5,
): Promise<string | null> {
  for (const url of candidates.slice(0, maxProbe)) {
    if (!isLikelyArticleUrl(url)) continue
    const st = await probeCiteHttpStatus(url, 7000)
    if (!isMissingHttpStatus(st)) return url
  }
  return null
}

/**
 * Resolve a news cite to a specific live article page.
 * Returns null when only a landing page is available or the article 404s.
 */
export async function resolveNewsArticleCiteUrl(
  id: string,
  currentUrl: string,
): Promise<{ url: string; fromFeed: boolean } | null> {
  const primary = (currentUrl || '').trim()
  // Already a specific article — keep only if not proven missing.
  if (primary && isLikelyArticleUrl(primary)) {
    const st = await probeCiteHttpStatus(primary)
    if (!isMissingHttpStatus(st)) return { url: primary, fromFeed: false }
    // Fall through: try feed for a fresher article
  }

  const feed =
    NEWS_ARTICLE_FEEDS[id] ||
    (primary
      ? Object.entries(NEWS_ARTICLE_FEEDS).find(([key]) =>
          id.toLowerCase().includes(key.split('-')[0] || '___'),
        )?.[1]
      : undefined)

  // Direct HTML scrape of the landing URL when no dedicated feed
  const candidates: string[] = []
  if (feed) {
    candidates.push(...(await collectCandidateArticles(feed)))
  } else if (primary && isLikelyNewsLandingUrl(primary)) {
    const html = await fetchText(primary)
    if (html) candidates.push(...parseHtmlArticleUrls(html, primary))
  }

  const live = await pickLiveArticleUrl(candidates)
  if (!live) return null
  return { url: live, fromFeed: true }
}

/** True when this cite id/url should prefer an article over a desk hub. */
export function shouldPreferNewsArticle(id: string, url: string, kind?: string): boolean {
  // Charts / quotes / trade UIs are instrument cites — not news articles.
  if (
    /\/(charts?|trade|futures|quote|gold-price)\b/i.test(url) ||
    /yahoo\.com\/quote/i.test(url) ||
    /kitco\.com\/charts/i.test(url)
  ) {
    return false
  }
  // Catalog ids for price/K-line desks
  if (/^(gold-api|kitco|binance|okx|bitget|yahoo-)/i.test(id) && !/news|opinion|survey/i.test(id)) {
    return false
  }
  if (kind === 'news') return true
  if (NEWS_ARTICLE_FEEDS[id]) return true
  if (
    /reuters|bloomberg|cnbc|wsj|ft\.com|kitco.*news|coindesk|decrypt|theblock|cointelegraph|apnews|caixin/i.test(
      `${id} ${url}`,
    )
  ) {
    return true
  }
  return isLikelyNewsLandingUrl(url)
}
