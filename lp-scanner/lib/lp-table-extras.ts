/**
 * Shared helpers for LP candidate table columns:
 * API connectability + quantitative proxy metrics.
 */

import { lookupLpApiConnect, type ApiConnectStatus } from "@/lib/lp-integration";
import { summarizeScorecardMetricsForLp } from "@/lib/quoting-strategy";
import type { QualityMetricsScorecard } from "@/lib/quality-metrics-scorecard";
import type { LpRecord } from "@/lib/types";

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
  metricsScore?: number;
  metricsDetail?: string;
  /** true when metrics came from quality scorecard proxies */
  metricsFromScorecard: boolean;
};

export function buildLpTableExtras(
  lp: LpRecord,
  scorecard?: QualityMetricsScorecard | null,
): LpTableExtras {
  const api = lookupLpApiConnect(lp);
  const fromCard = summarizeScorecardMetricsForLp(lp.slug, scorecard);
  if (fromCard.score != null) {
    return {
      apiConnect: api.status,
      apiProtocols: api.protocols.join(" / "),
      apiDocsUrl: api.docsUrl,
      metricsScore: fromCard.score,
      metricsDetail: fromCard.detail,
      metricsFromScorecard: true,
    };
  }
  const repo = repoQuantitativeProxy(lp);
  return {
    apiConnect: api.status,
    apiProtocols: api.protocols.join(" / "),
    apiDocsUrl: api.docsUrl,
    metricsScore: repo.score,
    metricsDetail: repo.detail,
    metricsFromScorecard: false,
  };
}
