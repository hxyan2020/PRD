/**
 * Live public-API fetches for quality research steps.
 * Every attempt records success with a short summary, or failure with how-to-get.
 */

import type { Locale, LpRecord } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";

/** open = free public fetch ok; closed = endpoint blocked/failed/no machine API; paid = needs purchase or LP commercial access */
export type LiveApiAccess = "open" | "closed" | "paid";

export type LiveApiAttempt = {
  id: string;
  name: string;
  url: string;
  ok: boolean;
  /** Set on every attempt after prefetch classification. */
  access?: LiveApiAccess;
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

/** Daily (or other) OHLC bar for K-line charts. */
export type CandleBar = {
  /** Unix seconds (UTC). */
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v?: number;
};

export type HistoricalCandles = {
  symbol: string;
  interval: "1d";
  source: string;
  sourceUrl: string;
  /** e.g. PAXG proxy for XAU */
  note?: string;
  bars: CandleBar[];
  stats?: {
    bars: number;
    from: string;
    to: string;
    firstClose: number;
    lastClose: number;
    returnPct: number;
    rangeHigh: number;
    rangeLow: number;
  };
};

export type QualityLiveApiBundle = {
  fetchedAt: string;
  symbol?: string;
  assetClass?: string;
  attempts: LiveApiAttempt[];
  market?: MarketTick;
  bookDepth?: BookDepth;
  /** Historical OHLC for quoting-quality K-line charts (when public API allows). */
  candles?: HistoricalCandles;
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
  if (s === "XRPUSD" || s === "XRPUSDT") return "XRP-USD";
  if (s === "ADAUSD" || s === "ADAUSDT") return "ADA-USD";
  if (s === "DOGEUSD" || s === "DOGEUSDT") return "DOGE-USD";
  if (s === "XAUUSD" || s === "GOLD") return "XAU-USD";
  if (s === "XAGUSD" || s === "SILVER") return "XAG-USD";
  // Generic crypto BASEUSD / BASEUSDT → BASE-USD when base looks like a ticker
  const m = s.match(/^([A-Z0-9]{2,10})(USDT|USDC|USD)$/);
  if (m && !["XAU", "XAG", "XPT", "XPD"].includes(m[1]!)) {
    return `${m[1]}-USD`;
  }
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

function candleStats(bars: CandleBar[]): HistoricalCandles["stats"] | undefined {
  if (!bars.length) return undefined;
  const first = bars[0]!;
  const last = bars[bars.length - 1]!;
  let hi = -Infinity;
  let lo = Infinity;
  for (const b of bars) {
    if (b.h > hi) hi = b.h;
    if (b.l < lo) lo = b.l;
  }
  const returnPct = first.c ? ((last.c - first.c) / first.c) * 100 : 0;
  return {
    bars: bars.length,
    from: new Date(first.t * 1000).toISOString().slice(0, 10),
    to: new Date(last.t * 1000).toISOString().slice(0, 10),
    firstClose: first.c,
    lastClose: last.c,
    returnPct,
    rangeHigh: hi,
    rangeLow: lo,
  };
}

function mergeCandleBars(batches: CandleBar[][]): CandleBar[] {
  const byT = new Map<number, CandleBar>();
  for (const batch of batches) {
    for (const b of batch) byT.set(b.t, b);
  }
  return [...byT.values()].sort((a, b) => a.t - b.t);
}

/** Coinbase Exchange daily candles — paginate to get ~600 trading days. */
async function fetchCoinbaseDailyCandles(
  product: string,
  symbol: string,
  locale: Locale,
  opts?: { note?: string; daysWanted?: number },
): Promise<{ attempt: LiveApiAttempt; candles?: HistoricalCandles }> {
  const daysWanted = opts?.daysWanted ?? 600;
  const granularity = 86400;
  const batches: CandleBar[][] = [];
  const urls: string[] = [];
  let lastError: string | undefined;
  let lastStatus: number | undefined;
  let totalMs = 0;

  // Coinbase caps ~300 candles per call; walk backwards in 300-day windows.
  const windowDays = 300;
  const windows = Math.ceil(daysWanted / windowDays);
  const now = Date.now();
  for (let w = 0; w < windows; w++) {
    const endMs = now - w * windowDays * 86400_000;
    const startMs = endMs - windowDays * 86400_000;
    const start = new Date(startMs).toISOString();
    const end = new Date(endMs).toISOString();
    const url = `https://api.exchange.coinbase.com/products/${product}/candles?granularity=${granularity}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
    urls.push(url);
    const { res, ms, error } = await timedFetch(url);
    totalMs += ms;
    if (!res || !res.ok) {
      lastError = error ?? `HTTP ${res?.status ?? "n/a"}`;
      lastStatus = res?.status;
      continue;
    }
    const raw = (await res.json()) as number[][];
    if (!Array.isArray(raw) || !raw.length) {
      lastError = "empty candle array";
      lastStatus = res.status;
      continue;
    }
    // Coinbase: [ time, low, high, open, close, volume ]
    const bars: CandleBar[] = raw
      .filter((row) => Array.isArray(row) && row.length >= 5)
      .map((row) => ({
        t: Number(row[0]),
        l: Number(row[1]),
        h: Number(row[2]),
        o: Number(row[3]),
        c: Number(row[4]),
        v: row[5] != null ? Number(row[5]) : undefined,
      }))
      .filter((b) => Number.isFinite(b.t) && Number.isFinite(b.c));
    batches.push(bars);
  }

  const bars = mergeCandleBars(batches);
  if (bars.length < 30) {
    return {
      attempt: {
        id: "history-candles",
        name: "Historical daily K-line (Coinbase)",
        url: urls[0] ?? "",
        ok: false,
        httpStatus: lastStatus,
        latencyMs: totalMs,
        error: lastError ?? `only ${bars.length} bars`,
        howToGet: howNoPublicApi(locale, `${symbol} historical daily OHLC`),
      },
    };
  }

  const stats = candleStats(bars)!;
  return {
    attempt: {
      id: "history-candles",
      name: "Historical daily K-line (Coinbase)",
      url: urls[0],
      ok: true,
      latencyMs: totalMs,
      summary: `${product} ${stats.bars}d ${stats.from}→${stats.to} ret=${stats.returnPct.toFixed(1)}%`,
    },
    candles: {
      symbol,
      interval: "1d",
      source: "Coinbase Exchange",
      sourceUrl: urls[0]!,
      note: opts?.note,
      bars,
      stats,
    },
  };
}

/** Frankfurter ECB daily mids → synthetic OHLC (O=prev close, H/L from adjacent mids). */
async function fetchFrankfurterHistoryCandles(
  base: string,
  quote: string,
  symbol: string,
  locale: Locale,
): Promise<{ attempt: LiveApiAttempt; candles?: HistoricalCandles }> {
  const start = new Date(Date.now() - 750 * 86400_000).toISOString().slice(0, 10);
  const url = `https://api.frankfurter.app/${start}..?from=${base}&to=${quote}`;
  const { res, ms, error } = await timedFetch(url);
  if (!res || !res.ok) {
    return {
      attempt: {
        id: "history-candles",
        name: "Historical daily K-line (Frankfurter)",
        url,
        ok: false,
        httpStatus: res?.status,
        latencyMs: ms,
        error: error ?? `HTTP ${res?.status ?? "n/a"}`,
        howToGet: howNoPublicApi(locale, `${symbol} historical FX mids`),
      },
    };
  }
  const data = (await res.json()) as {
    start_date?: string;
    end_date?: string;
    rates?: Record<string, Record<string, number>>;
  };
  const dates = Object.keys(data.rates ?? {}).sort();
  if (dates.length < 30) {
    return {
      attempt: {
        id: "history-candles",
        name: "Historical daily K-line (Frankfurter)",
        url,
        ok: false,
        httpStatus: res.status,
        latencyMs: ms,
        error: `only ${dates.length} sessions`,
        howToGet: howNoPublicApi(locale, `${symbol} historical FX mids`),
      },
    };
  }
  const bars: CandleBar[] = [];
  let prev: number | undefined;
  for (const d of dates) {
    const mid = data.rates![d]![quote];
    if (mid == null || !Number.isFinite(mid)) continue;
    const o = prev ?? mid;
    const c = mid;
    const h = Math.max(o, c);
    const l = Math.min(o, c);
    bars.push({
      t: Math.floor(new Date(`${d}T00:00:00Z`).getTime() / 1000),
      o,
      h,
      l,
      c,
    });
    prev = c;
  }
  const stats = candleStats(bars)!;
  return {
    attempt: {
      id: "history-candles",
      name: "Historical daily K-line (Frankfurter/ECB)",
      url,
      ok: true,
      httpStatus: res.status,
      latencyMs: ms,
      summary: `${base}/${quote} ${stats.bars} sessions ${stats.from}→${stats.to} (synthetic OHLC from ECB mid)`,
    },
    candles: {
      symbol,
      interval: "1d",
      source: "Frankfurter (ECB mid)",
      sourceUrl: url,
      note:
        locale === "zh-TW"
          ? "ECB 日終中間價合成 K 線（非可成交盤口 OHLC）"
          : isZh(locale)
            ? "ECB 日终中间价合成 K 线（非可成交盘口 OHLC）"
            : "Synthetic OHLC from ECB daily mid (not executable book OHLC)",
      bars,
      stats,
    },
  };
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
  let candles: HistoricalCandles | undefined;
  let productWiki: QualityLiveApiBundle["productWiki"];

  const product = coinbaseProduct(symbol);
  const pair = fxPair(symbol);
  const cgId = coingeckoId(symbol);
  const sym = symbol?.toUpperCase().replace(/[\/\s-_]/g, "") ?? "";

  // Market path by asset class / symbol
  if (
    product &&
    (assetClass === "crypto" ||
      /^(BTC|ETH|SOL|XRP|BNB|ADA|DOGE|AVAX|DOT|LINK)/.test(sym) ||
      sym.endsWith("USDT") ||
      sym.endsWith("USDC"))
  ) {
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

    const hist = await fetchCoinbaseDailyCandles(product, symbol ?? product, locale, {
      daysWanted: 600,
    });
    attempts.push(hist.attempt);
    if (hist.candles) candles = hist.candles;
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

    // XAU/XAG spot product often lacks Exchange candles — use PAXG-USD as gold proxy when needed
    const candleProduct = sym.startsWith("XAU") ? "PAXG-USD" : product;
    const hist = await fetchCoinbaseDailyCandles(candleProduct, symbol ?? product, locale, {
      daysWanted: 600,
      note: candleProduct === "PAXG-USD"
        ? isZh(locale)
          ? "公开源用 PAXG-USD 日 K 作为 XAU 历史代理（非 LBMA 实盘金）"
          : "PAXG-USD daily K-line used as public XAU history proxy (not LBMA loco London)"
        : undefined,
    });
    attempts.push(hist.attempt);
    if (hist.candles) candles = hist.candles;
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
      url: "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/",
      ok: false,
      access: "paid",
      error: "no free public BBO API — requires paid feed or LP FIX",
      howToGet: howNoPublicApi(locale, "FX executable bid/ask (needs LP FIX / paid feed)"),
    });
    const hist = await fetchFrankfurterHistoryCandles(base, quote, symbol ?? `${base}${quote}`, locale);
    attempts.push(hist.attempt);
    if (hist.candles) candles = hist.candles;
  } else {
    attempts.push({
      id: "market-tick",
      name: "Public market tick",
      url: "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/",
      ok: false,
      error: `no free public tick mapped for ${symbol ?? assetClass ?? "unknown"}`,
      howToGet: howNoPublicApi(
        locale,
        `${symbol ?? assetClass ?? "this product"} market tick`,
      ),
    });
    attempts.push({
      id: "history-candles",
      name: "Historical daily K-line",
      url: "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/",
      ok: false,
      error: `no free public OHLC mapped for ${symbol ?? assetClass ?? "unknown"}`,
      howToGet: howNoPublicApi(
        locale,
        `${symbol ?? assetClass ?? "this product"} historical K-line / OHLC`,
      ),
    });
  }

  // Always-unavailable LP-private feeds — stated once so every step can cite them
  // Always include a real acquisition URL (never leave url empty in the UI).
  for (const gap of [
    {
      id: "lp-fix",
      name: "LP FIX / executable book",
      what: "LP FIX session + executable book",
      url: "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/",
    },
    {
      id: "lp-tca",
      name: "LP TCA fills / slippage",
      what: "TCA fill & slippage samples",
      url: "https://www.amts.com/blog/how-to-choose-a-liquidity-provider/",
    },
    {
      id: "lp-lastlook",
      name: "Last-look / reject telemetry",
      what: "last-look duration & reject codes",
      url: "https://www.amts.com/blog/how-to-choose-a-liquidity-provider/",
    },
    {
      id: "lp-stress",
      name: "Stress-window live fills",
      what: "stress-window live fills",
      url: "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/",
    },
  ] as const) {
    attempts.push({
      id: gap.id,
      name: gap.name,
      url: gap.url,
      ok: false,
      access: "paid",
      error: "not a public API — purchase / LP commercial access required",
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

  const classified = attempts.map((a) => {
    if (a.access) return a;
    if (a.ok) return { ...a, access: "open" as const };
    // Intentional commercial / LP-private gaps only — public fetch failures stay "closed".
    if (a.id.startsWith("lp-") || a.id === "fx-bbo") {
      return { ...a, access: "paid" as const };
    }
    if (
      /not a public API|no free public|needs LP FIX|paid feed|purchase|commercial/i.test(
        `${a.error ?? ""}`,
      )
    ) {
      return { ...a, access: "paid" as const };
    }
    return { ...a, access: "closed" as const };
  });

  return {
    fetchedAt: new Date().toISOString(),
    symbol,
    assetClass,
    attempts: classified,
    market,
    bookDepth,
    candles,
    websiteProbes,
    productWiki,
  };
}

const ACQUIRE_URL =
  "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/";

export function liveAttemptToDataSource(
  a: LiveApiAttempt,
): {
  id: string;
  name: string;
  available: boolean;
  url?: string;
  howToGet?: string;
  note?: string;
  access?: LiveApiAccess;
} {
  const access: LiveApiAccess =
    a.access ??
    (a.ok
      ? "open"
      : a.id.startsWith("lp-") || a.id === "fx-bbo"
        ? "paid"
        : "closed");
  const accessNote =
    access === "paid"
      ? "paid/commercial"
      : access === "closed"
        ? "closed/unavailable"
        : "open";
  return {
    id: a.id,
    name: a.name,
    available: a.ok,
    // Always expose a clickable link (live result URL or acquisition guide).
    url: a.url || ACQUIRE_URL,
    howToGet: a.ok ? undefined : a.howToGet,
    access,
    note: a.ok
      ? [a.summary, a.latencyMs != null ? `${a.latencyMs}ms` : null, accessNote]
          .filter(Boolean)
          .join(" · ")
      : [a.error, accessNote].filter(Boolean).join(" · "),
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
