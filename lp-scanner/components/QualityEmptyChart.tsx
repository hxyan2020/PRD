"use client";

import type { QualityChart } from "@/lib/quality-research";
import { ChartOriginBadge } from "@/components/ChartOriginBadge";
import { useI18n } from "@/lib/i18n/context";

type Props = {
  chart: QualityChart;
};

export function QualityEmptyChart({ chart }: Props) {
  const { t } = useI18n();
  return (
    <div className="rounded-md border border-dashed border-rose-300 bg-rose-50/50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-rose-800">{chart.title}</p>
        <ChartOriginBadge origin={chart.origin ?? "unavailable"} />
      </div>
      <p className="mt-2 text-sm font-medium text-navy">
        {t("quality.chartEmpty")}: {chart.emptyReason || t("quality.chartEmpty.default")}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-navy-2">{chart.analysis}</p>
    </div>
  );
}
