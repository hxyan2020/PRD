"use client";

import type { ApiPrefetchInventory } from "@/lib/quality-api-gates";
import type { QualityMetricsScorecard as Scorecard } from "@/lib/quality-metrics-scorecard";
import { QualityMetricsDashboard } from "@/components/QualityMetricsDashboard";

/** @deprecated Prefer QualityMetricsDashboard — kept as thin alias for existing imports. */
export function QualityMetricsScorecardPanel({
  scorecard,
  apiPrefetch,
}: {
  scorecard: Scorecard;
  apiPrefetch?: ApiPrefetchInventory | null;
}) {
  return <QualityMetricsDashboard scorecard={scorecard} apiPrefetch={apiPrefetch} />;
}
