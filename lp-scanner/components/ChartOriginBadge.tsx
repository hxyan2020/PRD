"use client";

import { useI18n } from "@/lib/i18n/context";
import type { ChartDataOrigin } from "@/lib/quality-research";

const STYLES: Record<ChartDataOrigin, string> = {
  live: "border-emerald-200 bg-emerald-50 text-emerald-800",
  "repo-proxy": "border-sky-200 bg-sky-50 text-sky-900",
  synthetic: "border-amber/40 bg-amber-soft/70 text-amber",
  unavailable: "border-rose-200 bg-rose-50 text-rose-800",
};

export function ChartOriginBadge({ origin }: { origin?: ChartDataOrigin }) {
  const { t } = useI18n();
  if (!origin) return null;
  const label =
    origin === "live"
      ? t("quality.origin.live")
      : origin === "repo-proxy"
        ? t("quality.origin.repoProxy")
        : origin === "synthetic"
          ? t("quality.origin.synthetic")
          : t("quality.origin.unavailable");
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STYLES[origin]}`}>
      {label}
    </span>
  );
}
