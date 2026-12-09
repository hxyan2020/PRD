/**
 * Live public-API fetches for quality research steps.
 * Every attempt records success with a short summary, or failure with how-to-get.
 */

import type { Locale, LpRecord } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";

export type LiveApiAttempt = {
  id: string;
  name: string;
  url: string;
  ok: boolean;
  httpStatus?: number;
  latencyMs?: number;
  summary?: string;
  error?: string;
  howToGet?: string;
};

export type MarketTick = {
  symbol: string;
  bid?: number;
  ask?: number;
  mid?: number;
  spreadAbs?: number;
  spreadBps?: number;
  volume?: number;
  change24hPct?: number;
  source: string;
  sourceUrl: string;
  asOf: string;
};

export type BookDepth = {
  bidSize?: number;
  askSize?: number;
  levels: number;
  source: string;
  sourceUrl: string;
};

export type WebsiteProbe = {
  name: string;
  slug: string;
  url: string;
  ok: boolean;
  status?: number;
  ttfbMs?: number;
  error?: string;
};

export type QualityLiveApiBundle = {
  fetchedAt: string;
  symbol?: string;
  assetClass?: string;
  attempts: LiveApiAttempt[];
  market?: MarketTick;
  bookDepth?: BookDepth;
  websiteProbes: WebsiteProbe[];
  productWiki?: { title: string; extract: string; url: string };
};

const UA = "LPScanner/1.0 (+quality-live-apis)";

function twZh(locale: Locale) {
  return { zh: isZh(locale), tw: locale === "zh-TW" };
}

function howNoPublicApi(locale: Locale, what: string): string {
  const { zh, tw } = twZh(locale);
  return tw
    ? `此環境無法取得免費公開 API 的${what}。請向 LP 申請 Demo/UAT 或自備付費行情/成交源。`
    : zh
      ? `此环境无法取得免费公开 API 的${what}。请向 LP 申请 Demo/UAT 或自备付费行情/成交源。`
      : `No free public API for ${what} in this environment. Request LP Demo/UAT or bring a paid market/fill feed.`;
}

async function timedFetch(
  url: string,
  init?: RequestInit,
): Promise<{ res: Response | null; ms: number; error?: string }> {
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      ...init,
      headers: { Accept: "application/json", "User-Agent": UA, ...(init?.headers ?? {}) },
      signal: init?.signal ?? AbortSignal.timeout(6000),
      redirect: "follow",
    });
    return { res, ms: Date.now() - t0 };
  } catch (e) {
    return {
      res: null,
      ms: Date.now() - t0,
      error: e instanceof Error ? e.message : "fetch failed",
    };
  }
}

function coinbaseProduct(symbol?: string): string | null {
  const s = (symbol ?? "").toUpperCase().replace(/[\/\s-_]/g, "");
  if (s === "BTCUSD" || s === "BTCUSDT") return "BTC-USD";
  if (s === "ETHUSD" || s === "ETHUSDT") return "ETH-USD";
  if (s === "SOLUSD" || s === "SOLUSDT") return "SOL-USD";
  if (s === "XAUUSD" || s === "GOLD") return "XAU-USD";
  if (s === "XAGUSD" || s === "SILVER") return "XAG-USD";
  return null;
}

function fxPair(symbol?: string): { base: string; quote: string } | null {
  const s = (symbol ?? "").toUpperCase().replace(/[\/\s-_]/g, "");
  if (s.length === 6 && /^[A-Z]{6}$/.test(s)) {
    const base = s.slice(0, 3);
    const quote = s.slice(3);
    // Skip metals already handled via Coinbase
    if (base === "XAU" || base === "XAG") return null;
    // Skip crypto prefixes
    if (["BTC", "ETH", "SOL", "XRP", "BNB"].includes(base)) return null;
    return { base, quote };
  }
  return null;
}

function coingeckoId(symbol?: string): string | null {
  const s = (symbol ?? "").toUpperCase().replace(/[\/\s-_]/g, "");
  if (s.startsWith("BTC")) return "bitcoin";
  if (s.startsWith("ETH")) return "ethereum";
  if (s.startsWith("SOL")) return "solana";
  return null;
}

async function fetchCoinbaseTicker(
  product: string,
  symbol: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; market?: MarketTick }> {
  const url = `https://api.exchange.coinbase.com/products/${product}/ticker`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "coinbase-ticker",
        name: "Coinbase Exchange ticker",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "Coinbase ticker"),
      },
    };
  }
  const data = (await res.json()) as {
    bid?: string;
    ask?: string;
    price?: string;
    volume?: string;
    time?: string;
  };
  const bid = data.bid ? Number(data.bid) : undefined;
  const ask = data.ask ? Number(data.ask) : undefined;
  const mid =
    bid != null && ask != null
      ? (bid + ask) / 2
      : data.price
        ? Number(data.price)
        : undefined;
  const spreadAbs = bid != null && ask != null ? ask - bid : undefined;
  const spreadBps =
    spreadAbs != null && mid && mid > 0 ? (spreadAbs / mid) * 10_000 : undefined;
  const market: MarketTick = {
    symbol,
    bid,
    ask,
    mid,
    spreadAbs,
    spreadBps,
    volume: data.volume ? Number(data.volume) : undefined,
    source: "Coinbase Exchange",
    sourceUrl: url,
    asOf: data.time ?? new Date().toISOString(),
  };
  return {
    attempt: {
      id: "coinbase-ticker",
      name: "Coinbase Exchange ticker",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary:
        mid != null
          ? `${product} mid=${mid}${spreadBps != null ? ` spread=${spreadBps.toFixed(2)}bps` : ""}${market.volume != null ? ` vol=${market.volume.toFixed(2)}` : ""}`
          : `${product} tick ok`,
    },
    market,
  };
}

async function fetchCoinbaseBook(
  product: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; book?: BookDepth }> {
  const url = `https://api.exchange.coinbase.com/products/${product}/book?level=1`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "coinbase-book",
        name: "Coinbase Exchange L1 book",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "public L1 book"),
      },
    };
  }
  const data = (await res.json()) as {
    bids?: [string, string, number?][];
    asks?: [string, string, number?][];
  };
  const bidSize = data.bids?.[0]?.[1] ? Number(data.bids[0][1]) : undefined;
  const askSize = data.asks?.[0]?.[1] ? Number(data.asks[0][1]) : undefined;
  const book: BookDepth = {
    bidSize,
    askSize,
    levels: 1,
    source: "Coinbase Exchange",
    sourceUrl: url,
  };
  return {
    attempt: {
      id: "coinbase-book",
      name: "Coinbase Exchange L1 book",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `L1 bidSz=${bidSize ?? "—"} askSz=${askSize ?? "—"}`,
    },
    book,
  };
}

async function fetchCoinbaseSpot(
  product: string,
  symbol: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; market?: MarketTick }> {
  // Spot endpoint works for XAU-USD even when exchange product book may differ
  const base = product.split("-")[0]!;
  const quote = product.split("-")[1]!;
  const url = `https://api.coinbase.com/v2/prices/${base}-${quote}/spot`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "coinbase-spot",
        name: "Coinbase spot price",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "Coinbase spot"),
      },
    };
  }
  const data = (await res.json()) as { data?: { amount?: string; base?: string; currency?: string } };
  const mid = data.data?.amount ? Number(data.data.amount) : undefined;
  if (mid == null || !Number.isFinite(mid)) {
    return {
      attempt: {
        id: "coinbase-spot",
        name: "Coinbase spot price",
        url,
        ok: false,
        httpStatus: res.status,
        latencyMs: ms,
        error: "missing amount",
        howToGet: howNoPublicApi(locale, "Coinbase spot"),
      },
    };
  }
  return {
    attempt: {
      id: "coinbase-spot",
      name: "Coinbase spot price",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `${base}-${quote} spot=${mid}`,
    },
    market: {
      symbol,
      mid,
      source: "Coinbase Spot",
      sourceUrl: url,
      asOf: new Date().toISOString(),
    },
  };
}

async function fetchFrankfurter(
  base: string,
  quote: string,
  symbol: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; market?: MarketTick }> {
  const url = `https://api.frankfurter.app/latest?from=${base}&to=${quote}`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "frankfurter",
        name: "Frankfurter FX (ECB)",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "Frankfurter FX mid"),
      },
    };
  }
  const data = (await res.json()) as {
    amount?: number;
    base?: string;
    date?: string;
    rates?: Record<string, number>;
  };
  const mid = data.rates?.[quote];
  if (mid == null) {
    return {
      attempt: {
        id: "frankfurter",
        name: "Frankfurter FX (ECB)",
        url,
        ok: false,
        httpStatus: res.status,
        latencyMs: ms,
        error: `no rate for ${quote}`,
        howToGet: howNoPublicApi(locale, `${base}/${quote} mid`),
      },
    };
  }
  return {
    attempt: {
      id: "frankfurter",
      name: "Frankfurter FX (ECB)",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `${base}/${quote}=${mid} (ECB ${data.date ?? "—"}) — mid only, no bid/ask`,
    },
    market: {
      symbol,
      mid,
      source: "Frankfurter (ECB)",
      sourceUrl: url,
      asOf: data.date ? `${data.date}T00:00:00Z` : new Date().toISOString(),
    },
  };
}

async function fetchErApi(
  base: string,
  quote: string,
  locale: Locale,
): Promise<LiveApiAttempt> {
  const url = `https://open.er-api.com/v6/latest/${base}`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      id: "er-api",
      name: "Open ExchangeRate-API",
      url,
      ok: false,
      httpStatus: res?.status,
      latencyMs: ms,
      error: error ?? `HTTP ${res?.status ?? "n/a"}`,
      howToGet: howNoPublicApi(locale, "open.er-api FX mid"),
    };
  }
  const data = (await res.json()) as {
    result?: string;
    rates?: Record<string, number>;
    time_last_update_utc?: string;
  };
  const mid = data.rates?.[quote];
  if (data.result !== "success" || mid == null) {
    return {
      id: "er-api",
      name: "Open ExchangeRate-API",
      url,
      ok: false,
      httpStatus: res.status,
      latencyMs: ms,
      error: `no rate for ${quote}`,
      howToGet: howNoPublicApi(locale, `${base}/${quote}`),
    };
  }
  return {
    id: "er-api",
    name: "Open ExchangeRate-API",
    url,
    ok: true,
    httpStatus: res.status,
    latencyMs: ms,
    summary: `${base}/${quote}=${mid} @ ${data.time_last_update_utc ?? "—"}`,
  };
}

async function fetchCoinGecko(
  id: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; change24hPct?: number; vol?: number }> {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd&include_24hr_vol=true&include_24hr_change=true`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "coingecko",
        name: "CoinGecko simple price",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "CoinGecko 24h change/volume"),
      },
    };
  }
  const data = (await res.json()) as Record<
    string,
    { usd?: number; usd_24h_vol?: number; usd_24h_change?: number }
  >;
  const row = data[id];
  if (!row) {
    return {
      attempt: {
        id: "coingecko",
        name: "CoinGecko simple price",
        url,
        ok: false,
        httpStatus: res.status,
        latencyMs: ms,
        error: "id missing in response",
        howToGet: howNoPublicApi(locale, "CoinGecko"),
      },
    };
  }
  return {
    attempt: {
      id: "coingecko",
      name: "CoinGecko simple price",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `${id} usd=${row.usd} 24h=${row.usd_24h_change?.toFixed(2)}% vol=${row.usd_24h_vol?.toFixed(0)}`,
    },
    change24hPct: row.usd_24h_change,
    vol: row.usd_24h_vol,
  };
}

async function fetchProductWiki(
  symbol: string,
  assetClass: string | undefined,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; wiki?: QualityLiveApiBundle["productWiki"] }> {
  const titleMap: Record<string, string> = {
    BTCUSD: "Bitcoin",
    ETHUSD: "Ethereum",
    SOLUSD: "Solana",
    XAUUSD: "Gold",
    XAGUSD: "Silver",
    EURUSD: "Euro",
    GBPUSD: "Pound sterling",
    USDJPY: "Japanese yen",
    USOIL: "West Texas Intermediate",
    US30: "Dow Jones Industrial Average",
    NAS100: "Nasdaq-100",
    UK100: "FTSE 100 Index",
  };
  const title =
    titleMap[symbol.toUpperCase().replace(/[\/\s-_]/g, "")] ??
    (assetClass === "crypto" ? symbol : `${symbol} (finance)`);
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "wikipedia",
        name: "Wikipedia summary",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, "Wikipedia product summary"),
      },
    };
  }
  const data = (await res.json()) as {
    title?: string;
    extract?: string;
    type?: string;
    content_urls?: { desktop?: { page?: string } };
  };
  if (data.type === "disambiguation" || !data.extract) {
    return {
      attempt: {
        id: "wikipedia",
        name: "Wikipedia summary",
        url,
        ok: false,
        httpStatus: res.status,
        latencyMs: ms,
        error: "disambiguation or empty extract",
        howToGet: howNoPublicApi(locale, "Wikipedia product summary"),
      },
    };
  }
  const wiki = {
    title: data.title || title,
    extract: data.extract.slice(0, 320),
    url: data.content_urls?.desktop?.page || url,
  };
  return {
    attempt: {
      id: "wikipedia",
      name: "Wikipedia summary",
      url: wiki.url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `${wiki.title}: ${wiki.extract.slice(0, 120)}…`,
    },
    wiki,
  };
}

async function probeWebsite(lp: LpRecord): Promise<WebsiteProbe> {
  const url = lp.website;
  if (!url) {
    return {
      name: lp.name,
      slug: lp.slug,
      url: "",
      ok: false,
      error: "no website in repository",
    };
  }
  const t0 = Date.now();
  try {
    // Prefer HEAD to avoid downloading heavy marketing pages
    let res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": UA, Accept: "text/html" },
      signal: AbortSignal.timeout(5000),
      redirect: "follow",
    });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, {
        method: "GET",
        headers: { "User-Agent": UA, Accept: "text/html" },
        signal: AbortSignal.timeout(5000),
        redirect: "follow",
      });
      try {
        await res.body?.cancel();
      } catch {
        /* ignore */
      }
    }
    const ok = res.ok || (res.status >= 300 && res.status < 500);
    return {
      name: lp.name,
      slug: lp.slug,
      url,
      ok,
      status: res.status,
      ttfbMs: Date.now() - t0,
      error: ok ? undefined : `HTTP ${res.status}`,
    };
  } catch (e) {
    return {
      name: lp.name,
      slug: lp.slug,
      url,
      ok: false,
      ttfbMs: Date.now() - t0,
      error: e instanceof Error ? e.message : "probe failed",
    };
  }
}

/**
 * Fetch all free public APIs relevant to a quality run for `symbol`.
 * Always returns attempts[] — failed ones include howToGet.
 */
export async function fetchQualityLiveApis(args: {
  locale: Locale;
  symbol?: string;
  assetClass?: string;
  lps?: LpRecord[];
}): Promise<QualityLiveApiBundle> {
  const { locale, symbol, assetClass, lps = [] } = args;
  const attempts: LiveApiAttempt[] = [];
  let market: MarketTick | undefined;
  let bookDepth: BookDepth | undefined;
  let productWiki: QualityLiveApiBundle["productWiki"];

  const product = coinbaseProduct(symbol);
  const pair = fxPair(symbol);
  const cgId = coingeckoId(symbol);
  const sym = symbol?.toUpperCase().replace(/[\/\s-_]/g, "") ?? "";

  // Market path by asset class / symbol
  if (product && (assetClass === "crypto" || sym.startsWith("BTC") || sym.startsWith("ETH") || sym.startsWith("SOL"))) {
    const tick = await fetchCoinbaseTicker(product, symbol ?? product, locale);
    attempts.push(tick.attempt);
    if (tick.market) market = tick.market;

    const book = await fetchCoinbaseBook(product, locale);
    attempts.push(book.attempt);
    if (book.book) bookDepth = book.book;

    if (cgId) {
      const cg = await fetchCoinGecko(cgId, locale);
      attempts.push(cg.attempt);
      if (market && cg.change24hPct != null) market.change24hPct = cg.change24hPct;
      if (market && cg.vol != null && market.volume == null) market.volume = cg.vol;
    }
  } else if (product && (assetClass === "metals" || sym.startsWith("XAU") || sym.startsWith("XAG"))) {
    // Prefer spot for metals; also try exchange ticker
    const spot = await fetchCoinbaseSpot(product, symbol ?? product, locale);
    attempts.push(spot.attempt);
    if (spot.market) market = spot.market;

    const tick = await fetchCoinbaseTicker(product, symbol ?? product, locale);
    attempts.push(tick.attempt);
    if (tick.market) {
      market = {
        ...tick.market,
        mid: tick.market.mid ?? market?.mid,
      };
    }
    if (tick.attempt.ok) {
      const book = await fetchCoinbaseBook(product, locale);
      attempts.push(book.attempt);
      if (book.book) bookDepth = book.book;
    }
  } else if (pair || assetClass === "fx") {
    const base = pair?.base ?? "EUR";
    const quote = pair?.quote ?? "USD";
    const fx = await fetchFrankfurter(base, quote, symbol ?? `${base}${quote}`, locale);
    attempts.push(fx.attempt);
    if (fx.market) market = fx.market;
    attempts.push(await fetchErApi(base, quote, locale));
    // Explicit: no free public bid/ask for FX majors
    attempts.push({
      id: "fx-bbo",
      name: "FX executable bid/ask (public)",
      url: "",
      ok: false,
      error: "no free public BBO API",
      howToGet: howNoPublicApi(locale, "FX executable bid/ask (needs LP FIX / paid feed)"),
    });
  } else {
    attempts.push({
      id: "market-tick",
      name: "Public market tick",
      url: "",
      ok: false,
      error: `no free public tick mapped for ${symbol ?? assetClass ?? "unknown"}`,
      howToGet: howNoPublicApi(
        locale,
        `${symbol ?? assetClass ?? "this product"} market tick`,
      ),
    });
  }

  // Always-unavailable LP-private feeds — stated once so every step can cite them
  for (const gap of [
    {
      id: "lp-fix",
      name: "LP FIX / executable book",
      what: "LP FIX session + executable book",
    },
    {
      id: "lp-tca",
      name: "LP TCA fills / slippage",
      what: "TCA fill & slippage samples",
    },
    {
      id: "lp-lastlook",
      name: "Last-look / reject telemetry",
      what: "last-look duration & reject codes",
    },
    {
      id: "lp-stress",
      name: "Stress-window live fills",
      what: "stress-window live fills",
    },
  ] as const) {
    attempts.push({
      id: gap.id,
      name: gap.name,
      url: "",
      ok: false,
      error: "not a public API",
      howToGet: howNoPublicApi(locale, gap.what),
    });
  }

  if (symbol) {
    const wiki = await fetchProductWiki(symbol, assetClass, locale);
    attempts.push(wiki.attempt);
    if (wiki.wiki) productWiki = wiki.wiki;
  }

  // Website reachability / crude TTFB for top LPs
  const websiteProbes: WebsiteProbe[] = [];
  for (const lp of lps.slice(0, 5)) {
    const probe = await probeWebsite(lp);
    websiteProbes.push(probe);
    attempts.push({
      id: `web-${lp.slug}`,
      name: `${lp.name} website`,
      url: probe.url || "(none)",
      ok: probe.ok,
      httpStatus: probe.status,
      latencyMs: probe.ttfbMs,
      summary: probe.ok
        ? `HTTP ${probe.status} · TTFB ${probe.ttfbMs}ms`
        : undefined,
      error: probe.ok ? undefined : probe.error,
      howToGet: probe.ok
        ? undefined
        : probe.url
          ? howNoPublicApi(locale, `${lp.name} website probe`)
          : howNoPublicApi(locale, `${lp.name} website URL (missing in repo)`),
    });
  }

  return {
    fetchedAt: new Date().toISOString(),
    symbol,
    assetClass,
    attempts,
    market,
    bookDepth,
    websiteProbes,
    productWiki,
  };
}

export function liveAttemptToDataSource(
  a: LiveApiAttempt,
): {
  id: string;
  name: string;
  available: boolean;
  url?: string;
  howToGet?: string;
  note?: string;
} {
  return {
    id: a.id,
    name: a.name,
    available: a.ok,
    url: a.url || undefined,
    howToGet: a.ok ? undefined : a.howToGet,
    note: a.ok
      ? [a.summary, a.latencyMs != null ? `${a.latencyMs}ms` : null].filter(Boolean).join(" · ")
      : a.error,
  };
}

export function marketSummaryLine(market: MarketTick | undefined, locale: Locale): string | null {
  if (!market) return null;
  const { zh, tw } = twZh(locale);
  const parts: string[] = [];
  if (market.mid != null) parts.push(`mid=${market.mid}`);
  if (market.bid != null && market.ask != null) parts.push(`bbo=${market.bid}/${market.ask}`);
  if (market.spreadBps != null) parts.push(`spread=${market.spreadBps.toFixed(2)}bps`);
  if (market.change24hPct != null) parts.push(`24h=${market.change24hPct.toFixed(2)}%`);
  const head = tw ? "公開行情" : zh ? "公开行情" : "Public market";
  return `${head} (${market.source}): ${parts.join(" · ")} @ ${market.asOf}`;
}
