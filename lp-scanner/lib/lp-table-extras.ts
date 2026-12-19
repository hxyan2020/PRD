/**
 * Shared helpers for LP candidate table columns:
 * API connectability + quantitative proxy metrics.
 *
 * API connect "yes" for a product scan requires a product-specific quote URL
 * (symbol in path/query) — never a bare homepage / generic docs root.
 */

import { lookupLpApiConnect, type ApiConnectStatus } from "@/lib/lp-integration";
import { buildLpProductQuoteApi } from "@/lib/product-quote-apis";
import { summarizeScorecardMetricsForLp } from "@/lib/quoting-strategy";
import type { QualityMetricsScorecard } from "@/lib/quality-metrics-scorecard";
import type { AssetClass, LpRecord } from "@/lib/types";

const COST: Record<string, number> = {
  low: 88,
  medium: 70,
  high: 45,
  negotiated: 78,
};

const LATENCY: Record<string, number> = {
  "ultra-low": 92,
  low: 74,
  medium: 48,
};

/** Repository-only quantitative proxy when a full quality scorecard is absent. */
export function repoQuantitativeProxy(lp: LpRecord): { score: number; detail: string } {
  const cost = COST[lp.costTier] ?? 60;
  const lat = LATENCY[lp.latencyProfile] ?? 50;
  const px = Math.round(lp.pricingQuality * 20);
  const score = Math.round(cost * 0.35 + px * 0.4 + lat * 0.25);
  return {
    score,
    detail: `cost ${cost} · px ${px} · lat ${lat}`,
  };
}

export type LpTableExtras = {
  apiConnect: ApiConnectStatus;
  apiProtocols: string;
  apiDocsUrl?: string;
  /** Product-specific quote URL when symbol context is known. */
  productQuoteUrl?: string;
  productQuoteLabel?: string;
  metricsScore?: number;
  metricsDetail?: string;
  /** true when metrics came from quality scorecard proxies */
  metricsFromScorecard: boolean;
};

export function buildLpTableExtras(
  lp: LpRecord,
  scorecard?: QualityMetricsScorecard | null,
  opts?: { symbol?: string; assetClass?: AssetClass | string },
): LpTableExtras {
  const commercial = lookupLpApiConnect(lp);
  const productApi =
    opts?.symbol
      ? buildLpProductQuoteApi(lp, opts.symbol, opts.assetClass as AssetClass | undefined)
      : null;

  // Product scan: "yes" only when a symbol-specific public quote URL exists.
  // Without symbol context, fall back to commercial catalog readiness.
  let apiConnect: ApiConnectStatus;
  let apiDocsUrl: string | undefined;
  let apiProtocols: string;
  if (opts?.symbol) {
    if (productApi) {
      apiConnect = "yes";
      apiDocsUrl = productApi.url;
      apiProtocols = productApi.protocol;
    } else {
      apiConnect = commercial.status === "yes" ? "unknown" : commercial.status;
      apiDocsUrl = undefined;
      apiProtocols = commercial.protocols.join(" / ");
    }
  } else {
    apiConnect = commercial.status;
    apiDocsUrl = commercial.docsUrl;
    apiProtocols = commercial.protocols.join(" / ");
  }

  const fromCard = summarizeScorecardMetricsForLp(lp.slug, scorecard);
  if (fromCard.score != null) {
    return {
      apiConnect,
      apiProtocols,
      apiDocsUrl,
      productQuoteUrl: productApi?.url,
      productQuoteLabel: productApi?.label,
      metricsScore: fromCard.score,
      metricsDetail: fromCard.detail,
      metricsFromScorecard: true,
    };
  }
  const repo = repoQuantitativeProxy(lp);
  return {
    apiConnect,
    apiProtocols,
    apiDocsUrl,
    productQuoteUrl: productApi?.url,
    productQuoteLabel: productApi?.label,
    metricsScore: repo.score,
    metricsDetail: repo.detail,
    metricsFromScorecard: false,
  };
}
