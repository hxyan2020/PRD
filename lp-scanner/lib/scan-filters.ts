/**
 * Optional scan filters for Home product / LP search.
 * Empty string = no constraint (default).
 */

import { buildLpProductQuoteApi } from "@/lib/product-quote-apis";
import { resolveOptimalRegions, type OptimalRegionCode } from "@/lib/regions";
import type { AssetClass, LpRecord, RankedLp } from "@/lib/types";

/** Four desk region chips offered in the UI. */
export const SCAN_REGION_OPTIONS = ["UK", "EU", "ASIA", "GLOBAL"] as const;
export type ScanRegionOption = (typeof SCAN_REGION_OPTIONS)[number];

export type ScanPaidOption = "public" | "paid";

export type ProductScanFilters = {
  /** Override / constrain inferred asset class. */
  assetClass: "" | AssetClass;
  region: "" | ScanRegionOption;
  hours: "" | LpRecord["hours"];
  /** public = product-specific free quote API; paid = commercial/FIX only for this product. */
  paid: "" | ScanPaidOption;
};

export type LpScanFilters = {
  category: "" | LpRecord["category"];
  region: "" | ScanRegionOption;
  hours: "" | LpRecord["hours"];
  /** Used by Vantage? */
  vantage: "" | "yes" | "no";
  /** public quote venue vs commercial-only. */
  paid: "" | ScanPaidOption;
};

export const EMPTY_PRODUCT_FILTERS: ProductScanFilters = {
  assetClass: "",
  region: "",
  hours: "",
  paid: "",
};

export const EMPTY_LP_FILTERS: LpScanFilters = {
  category: "",
  region: "",
  hours: "",
  vantage: "",
  paid: "",
};

export function parseProductFilters(sp: URLSearchParams): ProductScanFilters {
  const assetClass = (sp.get("assetClass") ?? "") as ProductScanFilters["assetClass"];
  const region = (sp.get("region") ?? "") as ProductScanFilters["region"];
  const hours = (sp.get("hours") ?? "") as ProductScanFilters["hours"];
  const paid = (sp.get("paid") ?? "") as ProductScanFilters["paid"];
  return {
    assetClass: isAssetClass(assetClass) ? assetClass : "",
    region: isScanRegion(region) ? region : "",
    hours: isHours(hours) ? hours : "",
    paid: paid === "public" || paid === "paid" ? paid : "",
  };
}

export function parseLpFilters(sp: URLSearchParams): LpScanFilters {
  const category = (sp.get("category") ?? "") as LpScanFilters["category"];
  const region = (sp.get("region") ?? "") as LpScanFilters["region"];
  const hours = (sp.get("hours") ?? "") as LpScanFilters["hours"];
  const vantage = (sp.get("vantage") ?? "") as LpScanFilters["vantage"];
  const paid = (sp.get("paid") ?? "") as LpScanFilters["paid"];
  return {
    category: isCategory(category) ? category : "",
    region: isScanRegion(region) ? region : "",
    hours: isHours(hours) ? hours : "",
    vantage: vantage === "yes" || vantage === "no" ? vantage : "",
    paid: paid === "public" || paid === "paid" ? paid : "",
  };
}

export function productFiltersActive(f: ProductScanFilters): boolean {
  return !!(f.assetClass || f.region || f.hours || f.paid);
}

export function lpFiltersActive(f: LpScanFilters): boolean {
  return !!(f.category || f.region || f.hours || f.vantage || f.paid);
}

function isScanRegion(v: string): v is ScanRegionOption {
  return (SCAN_REGION_OPTIONS as readonly string[]).includes(v);
}

function isHours(v: string): v is LpRecord["hours"] {
  return v === "24/5" || v === "24/7" || v === "mixed" || v === "market-hours";
}

function isCategory(v: string): v is LpRecord["category"] {
  return v === "traditional" || v === "crypto" || v === "hybrid" || v === "technology";
}

function isAssetClass(v: string): v is AssetClass {
  return (
    v === "fx" ||
    v === "metals" ||
    v === "indices" ||
    v === "commodities" ||
    v === "energies" ||
    v === "equities" ||
    v === "crypto" ||
    v === "etf" ||
    v === "bonds"
  );
}

function regionMatch(lp: LpRecord, region: ScanRegionOption): boolean {
  const opts = resolveOptimalRegions(lp.slug, lp.optimalRegions);
  if (region === "GLOBAL") return opts.includes("GLOBAL") || opts.length > 0;
  if (region === "ASIA") {
    return opts.some((c) =>
      (["ASIA", "SG", "JP", "HK", "AE"] as OptimalRegionCode[]).includes(c),
    );
  }
  return opts.includes(region);
}

function hasPublicProductQuote(lp: LpRecord, symbol?: string, assetClass?: string): boolean {
  if (symbol) {
    return !!buildLpProductQuoteApi(lp, symbol, assetClass as AssetClass | undefined);
  }
  // LP-name search without a product: crypto venues typically expose public REST.
  if (lp.category === "crypto") return true;
  // Probe common symbols by asset coverage
  for (const probe of ["BTCUSD", "ETHUSD", "XAUUSD", "EURUSD"] as const) {
    if (buildLpProductQuoteApi(lp, probe)) return true;
  }
  return false;
}

export function filterRankingsByProductFilters(
  rankings: RankedLp[],
  filters: ProductScanFilters,
  symbol: string,
  assetClass: string,
): RankedLp[] {
  if (!productFiltersActive(filters)) return rankings;
  const ac = filters.assetClass || assetClass;
  let rows = rankings;
  if (filters.assetClass) {
    rows = rows.filter((r) => r.lp.assetClasses.includes(filters.assetClass as AssetClass));
  }
  if (filters.region) {
    rows = rows.filter((r) => regionMatch(r.lp, filters.region as ScanRegionOption));
  }
  if (filters.hours) {
    rows = rows.filter((r) => r.lp.hours === filters.hours);
  }
  if (filters.paid === "public") {
    rows = rows.filter(
      (r) =>
        !!r.productQuoteUrl ||
        hasPublicProductQuote(r.lp, symbol, ac),
    );
  } else if (filters.paid === "paid") {
    rows = rows.filter(
      (r) =>
        !r.productQuoteUrl &&
        !hasPublicProductQuote(r.lp, symbol, ac),
    );
  }
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function filterLpsByLpFilters(
  lps: LpRecord[],
  filters: LpScanFilters,
  nameQuery?: string,
): LpRecord[] {
  const n = (nameQuery ?? "").trim().toLowerCase();
  let rows = lps;
  if (n) {
    rows = rows.filter((lp) => {
      const hay = [lp.name, lp.slug, ...lp.aliases].join(" ").toLowerCase();
      return hay.includes(n);
    });
  }
  if (!lpFiltersActive(filters) && !n) return rows;
  if (filters.category) {
    rows = rows.filter((lp) => lp.category === filters.category);
  }
  if (filters.region) {
    rows = rows.filter((lp) => regionMatch(lp, filters.region as ScanRegionOption));
  }
  if (filters.hours) {
    rows = rows.filter((lp) => lp.hours === filters.hours);
  }
  if (filters.vantage === "yes") {
    rows = rows.filter((lp) => lp.usedByVantage);
  } else if (filters.vantage === "no") {
    rows = rows.filter((lp) => !lp.usedByVantage);
  }
  if (filters.paid === "public") {
    rows = rows.filter((lp) => hasPublicProductQuote(lp));
  } else if (filters.paid === "paid") {
    rows = rows.filter((lp) => !hasPublicProductQuote(lp));
  }
  return rows;
}

/** Build lightweight ranked rows for LP-name multi-match lists. */
export function lpsToRankedList(lps: LpRecord[]): RankedLp[] {
  return lps.map((lp, i) => ({
    lp,
    rank: i + 1,
    score: Math.round((lp.scoreHints.fxMajors + lp.pricingQuality * 10) * 10) / 10,
    offersProduct: true,
    reasons: [],
    liveNotes: [],
    productQuoteUrl: buildLpProductQuoteApi(lp, "BTCUSD")?.url ?? buildLpProductQuoteApi(lp, "XAUUSD")?.url,
    columns: {
      name: lp.name,
      usedByVantage: lp.usedByVantage,
      category: lp.category,
      hours: lp.hours,
      costTier: lp.costTier,
      pricingQuality: lp.pricingQuality,
      regions: lp.regions.join(", "),
      latency: lp.latencyProfile,
      score: 0,
    },
  })).map((r) => ({
    ...r,
    columns: { ...r.columns, score: r.score },
  }));
}

export function toQueryParams(
  filters: ProductScanFilters | LpScanFilters,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v) out[k] = String(v);
  }
  return out;
}
