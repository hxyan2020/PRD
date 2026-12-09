import type { AssetClass } from "@/lib/types";

export type ProductProfile = {
  symbol: string;
  aliases: string[];
  assetClass: AssetClass;
  session: "24/5" | "24/7" | "mixed";
  scoreKey: keyof import("@/lib/types").LpRecord["scoreHints"];
  keywords: string[];
  /** How the class was decided (catalog | heuristic). */
  inferredBy?: "catalog" | "heuristic";
};

export const PRODUCT_PROFILES: ProductProfile[] = [
  {
    symbol: "XAUUSD",
    aliases: ["GOLD", "XAU", "GOLDUSD"],
    assetClass: "metals",
    session: "24/5",
    scoreKey: "gold",
    keywords: ["gold", "xau", "precious metal"],
  },
  {
    symbol: "XAGUSD",
    aliases: ["SILVER", "XAG"],
    assetClass: "metals",
    session: "24/5",
    scoreKey: "gold",
    keywords: ["silver", "xag"],
  },
  {
    symbol: "XPTUSD",
    aliases: ["PLAT", "PLATINUM", "XPT"],
    assetClass: "metals",
    session: "24/5",
    scoreKey: "gold",
    keywords: ["platinum", "xpt"],
  },
  {
    symbol: "XPDUSD",
    aliases: ["PALL", "PALLADIUM", "XPD"],
    assetClass: "metals",
    session: "24/5",
    scoreKey: "gold",
    keywords: ["palladium", "xpd"],
  },
  {
    symbol: "EURUSD",
    aliases: ["EUR/USD"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["eurusd", "fx major", "euro"],
  },
  {
    symbol: "GBPUSD",
    aliases: ["CABLE", "GBP/USD"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["gbpusd", "cable"],
  },
  {
    symbol: "USDJPY",
    aliases: ["USD/JPY"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "asia",
    keywords: ["usdjpy", "yen"],
  },
  {
    symbol: "AUDUSD",
    aliases: ["AUD/USD"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["audusd"],
  },
  {
    symbol: "USDCAD",
    aliases: ["USD/CAD"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["usdcad"],
  },
  {
    symbol: "USDCHF",
    aliases: ["USD/CHF"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["usdchf"],
  },
  {
    symbol: "NZDUSD",
    aliases: ["NZD/USD"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["nzdusd"],
  },
  {
    symbol: "EURGBP",
    aliases: ["EUR/GBP"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "fxMajors",
    keywords: ["eurgbp"],
  },
  {
    symbol: "AUDJPY",
    aliases: ["AUD/JPY"],
    assetClass: "fx",
    session: "24/5",
    scoreKey: "asia",
    keywords: ["audjpy"],
  },
  {
    symbol: "US30",
    aliases: ["DJ30", "WALLSTREET", "DJI", "DJIA"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["dow", "us30", "index"],
  },
  {
    symbol: "NAS100",
    aliases: ["USTEC", "NDX", "NASDAQ", "US100"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["nasdaq", "nas100"],
  },
  {
    symbol: "SPX500",
    aliases: ["SPX", "US500", "SP500"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["s&p", "spx"],
  },
  {
    symbol: "UK100",
    aliases: ["FTSE", "UKX"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["ftse", "uk100"],
  },
  {
    symbol: "GER40",
    aliases: ["DE40", "DAX", "GER30"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["dax", "ger40"],
  },
  {
    symbol: "FRA40",
    aliases: ["CAC", "CAC40"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["cac", "fra40"],
  },
  {
    symbol: "EU50",
    aliases: ["STOXX50", "EUROSTOXX"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["eurostoxx", "eu50"],
  },
  {
    symbol: "JP225",
    aliases: ["NI225", "NIKKEI", "JPN225"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "asia",
    keywords: ["nikkei", "jp225"],
  },
  {
    symbol: "HK50",
    aliases: ["HSI", "HangSeng"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "asia",
    keywords: ["hang seng", "hk50"],
  },
  {
    symbol: "AUS200",
    aliases: ["ASX200", "AU200"],
    assetClass: "indices",
    session: "mixed",
    scoreKey: "indices",
    keywords: ["asx", "aus200"],
  },
  {
    symbol: "USOIL",
    aliases: ["WTI", "CL", "CRUDE", "XTIUSD"],
    assetClass: "energies",
    session: "24/5",
    scoreKey: "oil",
    keywords: ["oil", "wti", "crude"],
  },
  {
    symbol: "UKOIL",
    aliases: ["BRENT", "XBRUSD", "BRN"],
    assetClass: "energies",
    session: "24/5",
    scoreKey: "oil",
    keywords: ["brent", "ukoil"],
  },
  {
    symbol: "NATGAS",
    aliases: ["NG", "NGAS", "XNGUSD"],
    assetClass: "energies",
    session: "24/5",
    scoreKey: "oil",
    keywords: ["natgas", "gas"],
  },
  {
    symbol: "BTCUSD",
    aliases: ["BTC", "BITCOIN", "BTCUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["bitcoin", "btc", "crypto"],
  },
  {
    symbol: "ETHUSD",
    aliases: ["ETH", "ETHEREUM", "ETHUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["ethereum", "eth"],
  },
  {
    symbol: "SOLUSD",
    aliases: ["SOL", "SOLUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["solana", "sol"],
  },
  {
    symbol: "XRPUSD",
    aliases: ["XRP", "XRPUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["xrp", "ripple"],
  },
  {
    symbol: "BNBUSD",
    aliases: ["BNB", "BNBUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["bnb"],
  },
  {
    symbol: "ADAUSD",
    aliases: ["ADA", "ADAUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["cardano", "ada"],
  },
  {
    symbol: "DOGEUSD",
    aliases: ["DOGE", "DOGEUSDT"],
    assetClass: "crypto",
    session: "24/7",
    scoreKey: "crypto",
    keywords: ["doge"],
  },
];

/** ISO-ish FX currency codes used for pair detection. */
export const FX_CCY = new Set([
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "AUD",
  "NZD",
  "CAD",
  "CHF",
  "HKD",
  "SGD",
  "CNH",
  "CNY",
  "SEK",
  "NOK",
  "DKK",
  "MXN",
  "ZAR",
  "TRY",
  "PLN",
  "HUF",
  "CZK",
  "THB",
  "INR",
  "KRW",
  "ILS",
  "AED",
  "SAR",
]);

/** Common crypto base tickers (before USD/USDT/USDC). */
export const CRYPTO_BASES = new Set([
  "BTC",
  "ETH",
  "SOL",
  "XRP",
  "BNB",
  "DOGE",
  "ADA",
  "AVAX",
  "DOT",
  "LINK",
  "MATIC",
  "POL",
  "TON",
  "TRX",
  "LTC",
  "BCH",
  "ATOM",
  "NEAR",
  "APT",
  "SUI",
  "PEPE",
  "SHIB",
  "UNI",
  "AAVE",
  "FIL",
  "ICP",
  "ARB",
  "OP",
  "APT",
  "MKR",
  "AAVE",
]);

const INDEX_ALIASES: Record<string, string> = {
  US30: "US30",
  DJ30: "US30",
  DJI: "US30",
  DJIA: "US30",
  WALLSTREET: "US30",
  NAS100: "NAS100",
  USTEC: "NAS100",
  NDX: "NAS100",
  NASDAQ: "NAS100",
  US100: "NAS100",
  SPX500: "SPX500",
  SPX: "SPX500",
  US500: "SPX500",
  SP500: "SPX500",
  UK100: "UK100",
  FTSE: "UK100",
  UKX: "UK100",
  GER40: "GER40",
  DE40: "GER40",
  DAX: "GER40",
  GER30: "GER40",
  FRA40: "FRA40",
  CAC: "FRA40",
  CAC40: "FRA40",
  EU50: "EU50",
  STOXX50: "EU50",
  EUROSTOXX: "EU50",
  JP225: "JP225",
  NI225: "JP225",
  NIKKEI: "JP225",
  JPN225: "JP225",
  HK50: "HK50",
  HSI: "HK50",
  HANGSENG: "HK50",
  AUS200: "AUS200",
  ASX200: "AUS200",
  AU200: "AUS200",
};

export function normalizeSymbolToken(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\/\s-_]/g, "");
}

function heuristicProfile(
  symbol: string,
  assetClass: AssetClass,
  session: ProductProfile["session"],
  scoreKey: ProductProfile["scoreKey"],
  keywords: string[],
): ProductProfile {
  return {
    symbol,
    aliases: [],
    assetClass,
    session,
    scoreKey,
    keywords,
    inferredBy: "heuristic",
  };
}

/**
 * Infer asset class + session for any desk symbol.
 * Catalog hits first; otherwise structured heuristics (crypto / metals / energy / index / FX / equity).
 */
export function resolveProduct(raw: string): ProductProfile | null {
  const q = normalizeSymbolToken(raw);
  if (!q) return null;

  for (const p of PRODUCT_PROFILES) {
    const keys = [p.symbol, ...p.aliases].map((s) => normalizeSymbolToken(s));
    if (keys.includes(q)) {
      return { ...p, inferredBy: "catalog" };
    }
  }
  // Soft alias containment only for short catalog keys (≥3) to avoid GOLD∈… noise
  for (const p of PRODUCT_PROFILES) {
    const keys = [p.symbol, ...p.aliases].map((s) => normalizeSymbolToken(s));
    if (keys.some((k) => k.length >= 3 && (k === q || (q.length >= 4 && (k.includes(q) || q.includes(k)))))) {
      return { ...p, inferredBy: "catalog" };
    }
  }

  // Crypto: *USDT / *USDC / known base+USD
  if (q.endsWith("USDT") || q.endsWith("USDC")) {
    const base = q.replace(/USDT$|USDC$/, "");
    if (base.length >= 2) {
      return heuristicProfile(q, "crypto", "24/7", "crypto", ["crypto", base.toLowerCase()]);
    }
  }
  for (const base of CRYPTO_BASES) {
    if (q === base || q === `${base}USD` || q === `${base}USDT` || q === `${base}USDC`) {
      return heuristicProfile(
        q === base ? `${base}USD` : q,
        "crypto",
        "24/7",
        "crypto",
        ["crypto", base.toLowerCase()],
      );
    }
  }
  if (/^(BTC|ETH|SOL|XRP|BNB|DOGE|ADA)/.test(q) && q.length <= 12) {
    return heuristicProfile(q, "crypto", "24/7", "crypto", ["crypto", q.toLowerCase()]);
  }

  // Metals
  if (
    q.startsWith("XAU") ||
    q.startsWith("XAG") ||
    q.startsWith("XPT") ||
    q.startsWith("XPD") ||
    q.includes("GOLD") ||
    q.includes("SILVER") ||
    q.includes("PLAT") ||
    q.includes("PALL")
  ) {
    const symbol =
      q.startsWith("XAU") || q.includes("GOLD")
        ? q.startsWith("XAU")
          ? q
          : "XAUUSD"
        : q.startsWith("XAG") || q.includes("SILVER")
          ? q.startsWith("XAG")
            ? q
            : "XAGUSD"
          : q.startsWith("XPT") || q.includes("PLAT")
            ? q.startsWith("XPT")
              ? q
              : "XPTUSD"
            : q.startsWith("XPD") || q.includes("PALL")
              ? q.startsWith("XPD")
                ? q
                : "XPDUSD"
              : q;
    return heuristicProfile(symbol, "metals", "24/5", "gold", ["metals", symbol.toLowerCase()]);
  }

  // Energies
  if (
    /^(USOIL|UKOIL|WTI|BRENT|NATGAS|NGAS|XTIUSD|XBRUSD|XNGUSD)/.test(q) ||
    q === "CL" ||
    q === "NG" ||
    q === "BRN" ||
    q.includes("CRUDE") ||
    q.includes("BRENT") ||
    q.includes("NATGAS")
  ) {
    const symbol = /BRENT|UKOIL|XBR|BRN/.test(q)
      ? "UKOIL"
      : /NATGAS|XNG|^NG$|NGAS/.test(q)
        ? "NATGAS"
        : "USOIL";
    return heuristicProfile(symbol, "energies", "24/5", "oil", ["energy", "oil", symbol.toLowerCase()]);
  }

  // Indices
  const indexCanon = INDEX_ALIASES[q];
  if (indexCanon) {
    const hit = PRODUCT_PROFILES.find((p) => p.symbol === indexCanon);
    if (hit) return { ...hit, inferredBy: "catalog" };
    return heuristicProfile(indexCanon, "indices", "mixed", "indices", ["index", indexCanon.toLowerCase()]);
  }
  if (/^\d{2,3}$/.test(q) === false && /(30|40|50|100|200|225|500)$/.test(q) && q.length <= 8) {
    // US30 / GER40 / JP225 style already handled; catch leftovers like CHINA50
    return heuristicProfile(q, "indices", "mixed", q.includes("JP") || q.includes("HK") || q.includes("CN") ? "asia" : "indices", [
      "index",
      q.toLowerCase(),
    ]);
  }

  // FX: exactly two ISO currency codes
  if (q.length === 6) {
    const base = q.slice(0, 3);
    const quote = q.slice(3);
    if (FX_CCY.has(base) && FX_CCY.has(quote) && base !== quote) {
      // Metals masquerading as FX already handled
      if (base.startsWith("X")) {
        /* fall through */
      } else {
        const scoreKey = base === "JPY" || quote === "JPY" || base === "CNH" || quote === "CNH" ? "asia" : "fxMajors";
        return heuristicProfile(q, "fx", "24/5", scoreKey, ["fx", q.toLowerCase()]);
      }
    }
  }

  // Equity CFD / single name — short alpha token not matched above
  if (/^[A-Z]{1,5}$/.test(q) && !FX_CCY.has(q) && !CRYPTO_BASES.has(q)) {
    return heuristicProfile(q, "equities", "mixed", "indices", ["equity", q.toLowerCase()]);
  }

  // Last resort: unknown — do NOT silently label as FX majors
  return heuristicProfile(q, "commodities", "mixed", "fxMajors", ["unknown", q.toLowerCase()]);
}

/** Convenience: asset class only. */
export function inferAssetClass(raw: string): AssetClass {
  return resolveProduct(raw)?.assetClass ?? "commodities";
}
