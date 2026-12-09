"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n/context";
import type { ApiPrefetchInventory } from "@/lib/quality-api-gates";
import type {
  MetricAssessment,
  QualityMetricsScorecard as Scorecard,
} from "@/lib/quality-metrics-scorecard";
import type { ScoreBand } from "@/lib/quality-research";

function bandClass(band: ScoreBand | "gap"): string {
  if (band === "gap") return "bg-slate/40 text-mist border-line";
  if (band === "green") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (band === "yellow") return "bg-amber-soft text-amber border-amber/40";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

function bandBar(band: ScoreBand | "gap"): string {
  if (band === "gap") return "bg-slate/50";
  if (band === "green") return "bg-emerald-600";
  if (band === "yellow") return "bg-amber";
  return "bg-rose-600";
}

function bandText(band: ScoreBand): string {
  if (band === "green") return "text-emerald-700";
  if (band === "yellow") return "text-amber";
  return "text-rose-700";
}

function scoreTone(score?: number): string {
  if (score == null) return "bg-slate/30 text-mist";
  if (score >= 85) return "bg-emerald-100 text-emerald-800";
  if (score >= 65) return "bg-amber-soft text-amber";
  return "bg-rose-100 text-rose-800";
}

type Props = {
  scorecard: Scorecard;
  apiPrefetch?: ApiPrefetchInventory | null;
};

export function QualityMetricsDashboard({ scorecard, apiPrefetch }: Props) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"tiles" | "heatmap">("tiles");

  const proxyMetrics = scorecard.metrics.filter((m) => m.status === "proxy");
  const gapMetrics = scorecard.metrics.filter((m) => m.status === "unavailable");

  const heatmap = useMemo(() => {
    const cols = proxyMetrics;
    const lpMap = new Map<string, { name: string; slug: string; scores: Record<string, number | undefined> }>();
    for (const m of cols) {
      for (const row of m.perLp) {
        const cur = lpMap.get(row.slug) ?? { name: row.name, slug: row.slug, scores: {} };
        cur.scores[m.id] = row.score;
        lpMap.set(row.slug, cur);
      }
    }
    return { cols, rows: [...lpMap.values()] };
  }, [proxyMetrics]);

  return (
    <section className="rounded-xl border border-navy/15 bg-white/90 px-4 py-5 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal">
            {t("quality.dashboard.kicker")}
          </p>
          <h3 className="mt-1 font-display text-2xl text-navy">{t("quality.dashboard.title")}</h3>
          <p className="mt-1 max-w-3xl text-sm text-mist">{t("quality.dashboard.sub")}</p>
        </div>
        <div className="text-right">
          <p className={`font-display text-3xl ${bandText(scorecard.weightedBand)}`}>
            {scorecard.weightedScore}
            <span className="text-base text-mist">/100</span>
          </p>
          <span
            className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(scorecard.weightedBand)}`}
          >
            {t("quality.metrics.weighted")}
          </span>
        </div>
      </div>

      {/* KPI strip */}
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label={t("quality.metrics.weighted")}
          value={`${scorecard.weightedScore}/100`}
          hint={scorecard.title}
          tone={scorecard.weightedBand}
        />
        <Kpi
          label={t("quality.metrics.proxyCount")}
          value={String(scorecard.measuredCount)}
          hint={t("quality.dashboard.kpi.proxyHint")}
          tone="green"
        />
        <Kpi
          label={t("quality.metrics.gapCount")}
          value={String(scorecard.unavailableCount)}
          hint={t("quality.dashboard.kpi.gapHint")}
          tone={scorecard.unavailableCount > 0 ? "yellow" : "green"}
        />
        <Kpi
          label={t("quality.dashboard.kpi.api")}
          value={
            apiPrefetch
              ? `${apiPrefetch.open.length}/${apiPrefetch.open.length + apiPrefetch.closed.length + apiPrefetch.paid.length}`
              : "—"
          }
          hint={
            apiPrefetch
              ? apiPrefetch.summaryLine
              : t("quality.dashboard.kpi.apiEmpty")
          }
          tone={apiPrefetch && apiPrefetch.paid.length > 0 ? "yellow" : "green"}
        />
      </div>

      {/* Weighted dimensions */}
      <div className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">
              {t("quality.metrics.dimensions")}
            </p>
            <p className="mt-0.5 text-xs text-mist">{t("quality.dashboard.dimensionsHint")}</p>
          </div>
        </div>
        <div className="mt-3 grid gap-2 lg:grid-cols-2">
          {scorecard.dimensions.map((d) => (
            <div key={d.id} className="rounded-md border border-line/70 bg-foam/60 px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-navy">
                  {d.name}
                  <span className="ml-2 font-mono text-xs text-mist">{d.weightPct}%</span>
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(d.band)}`}
                >
                  {d.score == null ? t("quality.chartEmpty.default") : `${d.score}/100`}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-slate/40">
                <div
                  className={`h-full rounded ${bandBar(d.band)}`}
                  style={{ width: `${d.score == null ? 0 : Math.min(100, d.score)}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-mist">{d.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Execution metrics */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">
              {t("quality.metrics.table")}
            </p>
            <p className="mt-0.5 text-xs text-mist">{t("quality.dashboard.metricsHint")}</p>
          </div>
          <div className="flex gap-1 rounded-md border border-line bg-foam/80 p-0.5 text-xs">
            <button
              type="button"
              className={`touch-target rounded px-3 ${view === "tiles" ? "bg-navy text-foam" : "text-navy-2"}`}
              onClick={() => setView("tiles")}
            >
              {t("quality.dashboard.view.tiles")}
            </button>
            <button
              type="button"
              className={`touch-target rounded px-3 ${view === "heatmap" ? "bg-navy text-foam" : "text-navy-2"}`}
              onClick={() => setView("heatmap")}
            >
              {t("quality.dashboard.view.heatmap")}
            </button>
          </div>
        </div>

        {view === "tiles" ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {scorecard.metrics.map((m) => (
              <MetricTile
                key={m.id}
                metric={m}
                open={openId === m.id}
                onToggle={() => setOpenId(openId === m.id ? null : m.id)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-md border border-line">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-slate/40 text-mist">
                <tr>
                  <th className="sticky left-0 z-[1] bg-slate/95 px-3 py-2 font-semibold backdrop-blur-sm">
                    {t("col.name")}
                  </th>
                  {heatmap.cols.map((c) => (
                    <th key={c.id} className="px-2 py-2 font-semibold">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmap.rows.map((row) => (
                  <tr key={row.slug} className="border-t border-line/60">
                    <td className="sticky left-0 z-[1] bg-foam px-3 py-2 font-medium text-navy shadow-[2px_0_4px_rgba(12,18,34,0.06)]">
                      {row.name}
                    </td>
                    {heatmap.cols.map((c) => {
                      const s = row.scores[c.id];
                      return (
                        <td key={c.id} className="px-2 py-2">
                          <span
                            className={`inline-flex min-w-[3rem] justify-center rounded px-1.5 py-0.5 font-mono font-semibold ${scoreTone(s)}`}
                          >
                            {s != null ? s : "—"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            {gapMetrics.length > 0 && (
              <p className="border-t border-line bg-amber-soft/30 px-3 py-2 text-xs text-amber">
                {t("quality.dashboard.heatmapGap")}:{" "}
                {gapMetrics.map((m) => m.name).join(" · ")}
              </p>
            )}
          </div>
        )}

        {view === "tiles" && openId && (
          <MetricDetail
            metric={scorecard.metrics.find((m) => m.id === openId)!}
            onClose={() => setOpenId(null)}
          />
        )}
      </div>

      {/* Requirement legend */}
      <div className="mt-6 rounded-md border border-teal/20 bg-teal/5 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal">
          {t("quality.dashboard.why.title")}
        </p>
        <ul className="mt-2 grid gap-1.5 text-xs text-navy-2 sm:grid-cols-2">
          <li>
            <span className="font-semibold text-navy">{t("quality.dashboard.why.proxy")}: </span>
            {t("quality.dashboard.why.proxyBody")}
          </li>
          <li>
            <span className="font-semibold text-navy">{t("quality.dashboard.why.live")}: </span>
            {t("quality.dashboard.why.liveBody")}
          </li>
          <li>
            <span className="font-semibold text-navy">{t("quality.dashboard.why.weight")}: </span>
            {t("quality.dashboard.why.weightBody")}
          </li>
          <li>
            <span className="font-semibold text-navy">{t("quality.dashboard.why.gate")}: </span>
            {t("quality.dashboard.why.gateBody")}
          </li>
        </ul>
      </div>
    </section>
  );
}

function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: ScoreBand | "green" | "yellow";
}) {
  const band: ScoreBand = tone === "green" || tone === "yellow" ? tone : tone;
  return (
    <div className="rounded-md border border-line bg-foam/70 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-mist">{label}</p>
      <p className={`mt-1 font-display text-xl ${bandText(band)}`}>{value}</p>
      <p className="mt-0.5 line-clamp-2 text-[11px] text-mist">{hint}</p>
    </div>
  );
}

function MetricTile({
  metric,
  open,
  onToggle,
}: {
  metric: MetricAssessment;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const isGap = metric.status === "unavailable";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`rounded-md border px-3 py-3 text-left transition ${
        open
          ? "border-teal bg-teal-soft/40"
          : isGap
            ? "border-amber/35 bg-amber-soft/25 hover:border-amber/60"
            : "border-line bg-foam/70 hover:border-teal/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-navy">{metric.name}</p>
        <span
          className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
            isGap
              ? "border-amber/40 bg-amber-soft text-amber"
              : "border-teal/30 bg-teal-soft text-teal"
          }`}
        >
          {isGap ? t("quality.metrics.unavailable") : t("quality.metrics.proxy")}
        </span>
      </div>
      <p className="mt-2 font-display text-2xl text-navy">
        {isGap ? "—" : metric.score}
        {!isGap && <span className="text-sm text-mist">/100</span>}
      </p>
      <p className="mt-1 line-clamp-2 text-xs text-mist">{metric.what}</p>
      <p className="mt-2 text-[11px] font-medium text-teal">
        {open ? t("quality.collapse") : t("quality.dashboard.tile.open")}
      </p>
    </button>
  );
}

function MetricDetail({
  metric,
  onClose,
}: {
  metric: MetricAssessment;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="mt-3 rounded-md border border-teal/30 bg-foam/80 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-display text-lg text-navy">{metric.name}</h4>
          <p className="text-xs text-mist">{metric.valueLabel}</p>
        </div>
        <button
          type="button"
          className="rounded border border-line px-2 py-1 text-xs text-navy hover:border-teal"
          onClick={onClose}
        >
          {t("quality.collapse")}
        </button>
      </div>
      <div className="mt-2 grid gap-2 text-sm text-navy-2 sm:grid-cols-3">
        <p>
          <span className="font-medium text-navy">{t("quality.metrics.what")}: </span>
          {metric.what}
        </p>
        <p>
          <span className="font-medium text-navy">{t("quality.metrics.how")}: </span>
          {metric.how}
        </p>
        <p>
          <span className="font-medium text-navy">{t("quality.metrics.target")}: </span>
          {metric.target}
        </p>
      </div>
      <p className="mt-2 text-xs text-mist">{metric.evidence}</p>
      {metric.howToGet && (
        <p className="mt-2 text-xs">
          <span className="font-semibold text-amber">{t("quality.howToGet")}: </span>
          {metric.howToGet}
        </p>
      )}
      {(metric.links?.length ?? 0) > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal">
            {t("quality.dataLinks")}
          </p>
          <ul className="mt-1 space-y-1">
            {metric.links.slice(0, 8).map((l) => (
              <li key={`${metric.id}-${l.url}`} className="text-xs">
                <a
                  href={l.url}
                  target={l.url.startsWith("http") ? "_blank" : undefined}
                  rel={l.url.startsWith("http") ? "noreferrer" : undefined}
                  className="font-medium text-teal underline-offset-2 hover:underline"
                >
                  {l.label}
                </a>
                <span className="ml-2 break-all text-mist">{l.url}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {metric.perLp.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="text-mist">
              <tr>
                <th className="py-1 pr-3">{t("col.name")}</th>
                <th className="py-1 pr-3">{t("quality.score")}</th>
                <th className="py-1">{t("quality.metrics.note")}</th>
              </tr>
            </thead>
            <tbody>
              {metric.perLp.map((row) => (
                <tr key={row.slug} className="border-t border-line/50">
                  <td className="py-1.5 pr-3 font-medium">{row.name}</td>
                  <td className="py-1.5 pr-3 font-mono">
                    {row.score != null ? `${row.score}/100` : "—"}
                  </td>
                  <td className="py-1.5 text-mist">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
