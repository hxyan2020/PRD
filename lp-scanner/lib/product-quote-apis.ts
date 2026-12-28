/**
 * Product-specific public quote API URLs per LP / venue.
 * URLs must include the instrument (path or query) — never a bare homepage or generic /api root.
 */

import { CRYPTO_BASES, FX_CCY, normalizeSymbolToken, resolveProduct } from "@/lib/products";
import type { AssetClass, LpRecord } from "@/lib/types";

export type ProductQuoteApi = {
  /** LP slug this URL belongs to (or "reference" for non-LP public mids). */
  slug: string;
  label: string;
  /** Fully-qualified URL that returns a quote for THIS symbol. */
  url: string;
  protocol: "REST" | "HTTP";
  /** True when the URL is a free public machine API (paste into browser/curl). */
  public: boolean;
  /** Venue symbol encoding used in the URL. */
  venueSymbol: string;
};

export type SymbolParts = {
  compact: string;
  assetClass: AssetClass;
  /** Crypto base e.g. BTC */
  cryptoBase?: string;
  /** Crypto quote e.g. USD / USDT */
  cryptoQuote?: string;
  fxBase?: string;
  fxQuote?: string;
  metal?: "XAU" | "XAG" | "XPT" | "XPD";
};

export function parseSymbolParts(raw: string, assetClassHint?: AssetClass): SymbolParts {
  const compact = normalizeSymbolToken(raw);
  const profile = resolveProduct(compact);
  const assetClass = assetClassHint ?? profile?.assetClass ?? "commodities";

  if (assetClass === "crypto" || CRYPTO_BASES.has(compact.replace(/USDT$|USDC$|USD$/, "")) || compact.endsWith("USDT")) {
    let base = compact;
    let quote = "USD";
    if (compact.endsWith("USDT")) {
      base = compact.slice(0, -4);
      quote = "USDT";
    } else if (compact.endsWith("USDC")) {
      base = compact.slice(0, -4);
      quote = "USDC";
    } else if (compact.endsWith("USD") && compact.length > 3) {
      base = compact.slice(0, -3);
      quote = "USD";
    } else if (CRYPTO_BASES.has(compact)) {
      base = compact;
      quote = "USD";
    }
    return { compact: compact.endsWith("USD") || compact.endsWith("USDT") ? compact : `${base}USD`, assetClass: "crypto", cryptoBase: base, cryptoQuote: quote };
  }

  if (assetClass === "metals" || /^(XAU|XAG|XPT|XPD)/.test(compact)) {
    const metal = (compact.slice(0, 3) as SymbolParts["metal"]) || "XAU";
    return { compact: compact.length >= 6 ? compact : `${metal}USD`, assetClass: "metals", metal };
  }

  if (assetClass === "fx" && compact.length === 6) {
    const fxBase = compact.slice(0, 3);
    const fxQuote = compact.slice(3);
    if (FX_CCY.has(fxBase) && FX_CCY.has(fxQuote)) {
      return { compact, assetClass: "fx", fxBase, fxQuote };
    }
  }

  return { compact, assetClass };
}

function cryptoVenueForms(parts: SymbolParts): {
  usdt: string;
  usd: string;
  dashUsdt: string;
  dashUsd: string;
  underUsdt: string;
  lower: string;
} | null {
  if (!parts.cryptoBase) return null;
  const b = parts.cryptoBase.toUpperCase();
  return {
    usdt: `${b}USDT`,
    usd: `${b}USD`,
    dashUsdt: `${b}-USDT`,
    dashUsd: `${b}-USD`,
    underUsdt: `${b}_USDT`,
    lower: `${b.toLowerCase()}usdt`,
  };
}

/** Build the product-specific public quote URL for one LP + symbol, or null if unknown. */
export function buildLpProductQuoteApi(
  lp: Pick<LpRecord, "slug" | "name" | "category" | "assetClasses">,
  symbol: string,
  assetClass?: AssetClass,
): ProductQuoteApi | null {
  const parts = parseSymbolParts(symbol, assetClass);
  const slug = lp.slug;

  // --- Crypto venues ---
  const c = cryptoVenueForms(parts);
  if (parts.assetClass === "crypto" && c) {
    switch (slug) {
      case "binance":
        return {
          slug,
          label: `${lp.name} ${c.usdt} bookTicker`,
          url: `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${c.usdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.usdt,
        };
      case "okx":
        return {
          slug,
          label: `${lp.name} ${c.dashUsdt} ticker`,
          url: `https://www.okx.com/api/v5/market/ticker?instId=${c.dashUsdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.dashUsdt,
        };
      case "bybit":
        return {
          slug,
          label: `${lp.name} ${c.usdt} spot ticker`,
          url: `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${c.usdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.usdt,
        };
      case "bitget":
        return {
          slug,
          label: `${lp.name} ${c.usdt} ticker`,
          url: `https://api.bitget.com/api/v2/spot/market/tickers?symbol=${c.usdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.usdt,
        };
      case "gateio":
        return {
          slug,
          label: `${lp.name} ${c.underUsdt} ticker`,
          url: `https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${c.underUsdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.underUsdt,
        };
      case "kucoin":
        return {
          slug,
          label: `${lp.name} ${c.dashUsdt} level1`,
          url: `https://api.kucoin.com/api/v1/market/orderbook/level1?symbol=${c.dashUsdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.dashUsdt,
        };
      case "mexc":
        return {
          slug,
          label: `${lp.name} ${c.usdt} bookTicker`,
          url: `https://api.mexc.com/api/v3/ticker/bookTicker?symbol=${c.usdt}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.usdt,
        };
      case "htx":
        return {
          slug,
          label: `${lp.name} ${c.lower} merged`,
          url: `https://api.huobi.pro/market/detail/merged?symbol=${c.lower}`,
          protocol: "REST",
          public: true,
          venueSymbol: c.lower,
        };
      case "coinbase":
        return {
          slug,
          label: `${lp.name} ${c.dashUsd} ticker`,
          url: `https://api.exchange.coinbase.com/products/${c.dashUsd}/ticker`,
          protocol: "REST",
          public: true,
          venueSymbol: c.dashUsd,
        };
      case "kraken": {
        const pair =
          c.usdt.startsWith("BTC") || c.usd.startsWith("BTC")
            ? "XBTUSD"
            : c.usdt.startsWith("ETH")
              ? "ETHUSD"
              : c.usdt.startsWith("SOL")
                ? "SOLUSD"
                : c.usdt.startsWith("XRP")
                  ? "XRPUSD"
                  : c.usdt.startsWith("ADA")
                    ? "ADAUSD"
                    : c.usdt.startsWith("DOGE")
                      ? "DOGEUSD"
                      : null;
        if (!pair) return null;
        return {
          slug,
          label: `${lp.name} ${pair} ticker`,
          url: `https://api.kraken.com/0/public/Ticker?pair=${pair}`,
          protocol: "REST",
          public: true,
          venueSymbol: pair,
        };
      }
      case "bitstamp": {
        const pair = `${parts.cryptoBase!.toLowerCase()}usd`;
        return {
          slug,
          label: `${lp.name} ${pair} ticker`,
          url: `https://www.bitstamp.net/api/v2/ticker/${pair}/`,
          protocol: "REST",
          public: true,
          venueSymbol: pair,
        };
      }
      case "deribit": {
        const inst = `${parts.cryptoBase}-PERPETUAL`;
        return {
          slug,
          label: `${lp.name} ${inst} ticker`,
          url: `https://www.deribit.com/api/v2/public/ticker?instrument_name=${inst}`,
          protocol: "REST",
          public: true,
          venueSymbol: inst,
        };
      }
      default:
        break;
    }
  }

  // --- Metals via Coinbase spot products ---
  if (parts.assetClass === "metals" && parts.metal && slug === "coinbase") {
    const venueSymbol = `${parts.metal}-USD`;
    return {
      slug,
      label: `${lp.name} ${venueSymbol} ticker`,
      url: `https://api.exchange.coinbase.com/products/${venueSymbol}/ticker`,
      protocol: "REST",
      public: true,
      venueSymbol,
    };
  }

  // --- FX: no free per-LP executable BBO. Frankfurter is a reference mid only (not an LP). ---
  // Intentionally return null for traditional FX LPs — they need FIX/Demo, not a fake product URL.

  return null;
}

/** All LPs in the list that expose a product-specific public quote URL for this symbol. */
export function listLpsWithProductQuoteApis(
  lps: LpRecord[],
  symbol: string,
  assetClass?: AssetClass,
): { lp: LpRecord; quote: ProductQuoteApi }[] {
  const out: { lp: LpRecord; quote: ProductQuoteApi }[] = [];
  for (const lp of lps) {
    const quote = buildLpProductQuoteApi(lp, symbol, assetClass);
    if (quote) out.push({ lp, quote });
  }
  return out;
}

/** Non-LP public reference mid URLs that still include the product (for desk paste). */
export function buildReferenceProductQuoteApis(symbol: string, assetClass?: AssetClass): ProductQuoteApi[] {
  const parts = parseSymbolParts(symbol, assetClass);
  const out: ProductQuoteApi[] = [];

  if (parts.assetClass === "fx" && parts.fxBase && parts.fxQuote) {
    out.push({
      slug: "reference-frankfurter",
      label: `Frankfurter ${parts.fxBase}/${parts.fxQuote} mid`,
      url: `https://api.frankfurter.app/latest?from=${parts.fxBase}&to=${parts.fxQuote}`,
      protocol: "REST",
      public: true,
      venueSymbol: `${parts.fxBase}${parts.fxQuote}`,
    });
    out.push({
      slug: "reference-erapi",
      label: `Open ER-API ${parts.fxBase} rates`,
      url: `https://open.er-api.com/v6/latest/${parts.fxBase}`,
      protocol: "REST",
      public: true,
      venueSymbol: parts.fxBase,
    });
  }

  if (parts.assetClass === "metals" && parts.metal) {
    const venueSymbol = `${parts.metal}-USD`;
    out.push({
      slug: "reference-coinbase",
      label: `Coinbase ${venueSymbol} spot`,
      url: `https://api.coinbase.com/v2/prices/${venueSymbol}/spot`,
      protocol: "REST",
      public: true,
      venueSymbol,
    });
  }

  if (parts.assetClass === "crypto" && parts.cryptoBase) {
    const dash = `${parts.cryptoBase}-USD`;
    out.push({
      slug: "reference-coinbase",
      label: `Coinbase ${dash} spot`,
      url: `https://api.coinbase.com/v2/prices/${dash}/spot`,
      protocol: "REST",
      public: true,
      venueSymbol: dash,
    });
  }

  return out;
}

/** True when URL looks product-specific (contains venue symbol / pair), not a bare site root. */
export function isProductSpecificQuoteUrl(url: string, venueSymbol?: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    const u = new URL(url);
    if (!u.pathname || u.pathname === "/") {
      // query-only APIs still ok if they carry the symbol
      if (![...u.searchParams.values()].some((v) => /[A-Z0-9-]{3,}/i.test(v))) return false;
    }
    if (venueSymbol) {
      const hay = `${u.pathname}?${u.search}`.toUpperCase();
      const needle = venueSymbol.toUpperCase().replace(/_/g, "");
      const soft = venueSymbol.toUpperCase();
      if (!hay.includes(soft) && !hay.replace(/_/g, "").includes(needle)) return false;
    }
    // Reject bare marketing homepages
    if (/^\/?$/.test(u.pathname) && [...u.searchParams.keys()].length === 0) return false;
    return true;
  } catch {
    return false;
  }
}
