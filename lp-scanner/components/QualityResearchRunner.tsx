"use client";

import { useEffect, useRef, useState } from "react";
import { ApiPrefetchPanel } from "@/components/ApiPrefetchPanel";
import { LpLogo } from "@/components/LpLogo";
import { QualityLpCardList } from "@/components/QualityLpCardList";
import { QualityMetricsScorecardPanel } from "@/components/QualityMetricsScorecard";
import { QualityStepBody } from "@/components/QualityStepBody";
import { IntegrationFeasibilityPanel } from "@/components/IntegrationFeasibilityPanel";
import { QualityHistoryKlinePanel } from "@/components/QualityHistoryKlinePanel";
import { QuotingStrategyPanel } from "@/components/QuotingStrategyPanel";
import { useI18n } from "@/lib/i18n/context";
import { isZh } from "@/lib/i18n/locale";
import type { ApiPrefetchInventory } from "@/lib/quality-api-gates";
import type { QualityLpCard } from "@/lib/quality-lp-cards";
import type { QuotingStrategy } from "@/lib/quoting-strategy";
import {
  scoreBandLabel,
  type QualityReport,
  type QualityStep,
  type ScoreBand,
} from "@/lib/quality-research";
import type { Locale } from "@/lib/types";

type Props = {
  mode: "product" | "lp";
  query: string;
  lpId?: string;
  /** When running LP mode from a product scan, keep product context for RYG scores. */
  product?: string;
  autoStart?: boolean;
  onClose?: () => void;
};

function bandClass(band: ScoreBand): string {
  if (band === "green") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (band === "yellow") return "bg-amber-soft text-amber border-amber/40";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

function bandTextClass(band: ScoreBand): string {
  if (band === "green") return "text-emerald-700";
  if (band === "yellow") return "text-amber";
  return "text-rose-700";
}

type UiStep = QualityStep & {
  uiStatus: "pending" | "running" | "done" | "warn" | "skipped";
};

export function QualityResearchRunner({
  mode,
  query,
  lpId,
  product,
  autoStart,
  onClose,
}: Props) {
  const { t, locale } = useI18n();
  const [running, setRunning] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const [currentItem, setCurrentItem] = useState("");
  const [progress, setProgress] = useState<{ index: number; total: number } | null>(null);
  const [steps, setSteps] = useState<UiStep[]>([]);
  const [lpCards, setLpCards] = useState<QualityLpCard[]>([]);
  const [strategy, setStrategy] = useState<QuotingStrategy | null>(null);
  const [apiPrefetch, setApiPrefetch] = useState<ApiPrefetchInventory | null>(null);
  const [report, setReport] = useState<QualityReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stepsOpen, setStepsOpen] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [steps, liveMsg, lpCards.length, strategy]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [liveMsg, currentItem, steps.length, lpCards.length]);

  // Lock page scroll / interaction while a run is in progress.
  useEffect(() => {
    if (!running) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [running]);

  useEffect(() => {
    if (autoStart && !started.current) {
      started.current = true;
      void run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  async function run() {
    if (running) return;
    setRunning(true);
    setError(null);
    setReport(null);
    setSteps([]);
    setLpCards([]);
    setStrategy(null);
    setApiPrefetch(null);
    setStepsOpen(true);
    setCurrentItem("");
    setProgress(null);
    setLiveMsg(
      isZh(locale)
        ? "启动质量测试：先自动捞取 API…"
        : "Starting quality test: prefetching APIs first…",
    );

    const params = new URLSearchParams({
      mode,
      locale,
      q: query,
    });
    if (lpId) params.set("lpId", lpId);
    if (product) params.set("product", product);

    try {
      const res = await fetch(`/api/quality/stream?${params.toString()}`);
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const chunk of parts) {
          const lines = chunk.split("\n");
          let event = "message";
          let data = "";
          for (const line of lines) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            if (line.startsWith("data:")) data += line.slice(5).trim();
          }
          if (!data) continue;
          const payload = JSON.parse(data) as Record<string, unknown>;
          handleEvent(event, payload, locale);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "stream failed");
    } finally {
      setRunning(false);
      setLiveMsg("");
    }
  }

  function handleEvent(event: string, payload: Record<string, unknown>, loc: Locale) {
    if (event === "status") {
      setLiveMsg(String(payload.message ?? ""));
      if (typeof payload.current === "string" && payload.current) {
        setCurrentItem(payload.current);
      }
      const index = Number(payload.index);
      const total = Number(payload.total);
      if (Number.isFinite(index) && Number.isFinite(total) && total > 0) {
        setProgress({ index, total });
      }
      return;
    }
    if (event === "api_prefetch") {
      setApiPrefetch(payload as unknown as ApiPrefetchInventory);
      setLiveMsg(String((payload as ApiPrefetchInventory).summaryLine ?? ""));
      return;
    }
    if (event === "meta") {
      const total = Number(payload.stepCount);
      if (Number.isFinite(total) && total > 0) {
        setProgress((p) => p ?? { index: 0, total });
      }
      return;
    }
    if (event === "step_start") {
      const index = Number(payload.index);
      const title = String(payload.title ?? "");
      const action = String(payload.action ?? "");
      const id = String(payload.id ?? index);
      setCurrentItem(title);
      setLiveMsg(
        isZh(loc)
          ? `步骤 ${index}: ${title} — 执行中…`
          : `Step ${index}: ${title} — running…`,
      );
      setSteps((prev) => {
        const next = prev.filter((s) => s.id !== id);
        next.push({
          id,
          index,
          title,
          action,
          result: "",
          details: [],
          status: "running",
          pros: [],
          cons: [],
          uiStatus: "running",
        });
        return next.sort((a, b) => a.index - b.index);
      });
      return;
    }
    if (event === "step_done") {
      const step = payload as unknown as QualityStep;
      const uiStatus: UiStep["uiStatus"] =
        step.status === "skipped"
          ? "skipped"
          : step.status === "warn"
            ? "warn"
            : "done";
      setSteps((prev) => {
        const others = prev.filter((s) => s.id !== step.id);
        return [...others, { ...step, uiStatus }].sort((a, b) => a.index - b.index);
      });
      return;
    }
    if (event === "lp_card") {
      const card = payload as unknown as QualityLpCard;
      setCurrentItem(card.name);
      setLpCards((prev) => {
        if (prev.some((c) => c.id === card.id)) return prev;
        return [...prev, card];
      });
      return;
    }
    if (event === "strategy") {
      setStrategy(payload as unknown as QuotingStrategy);
      return;
    }
    if (event === "complete") {
      const full = payload.report as QualityReport;
      setReport(full);
      if (full.lpCards?.length) setLpCards(full.lpCards);
      if (full.quotingStrategy) setStrategy(full.quotingStrategy);
      if (full.apiPrefetch) setApiPrefetch(full.apiPrefetch);
      // After a product multi-LP run, collapse the long shared step log so strategy + LP cards lead.
      if (full.mode === "product") setStepsOpen(false);
      setCurrentItem("");
      setProgress(null);
      setLiveMsg(isZh(loc) ? "研究完成" : "Research complete");
      return;
    }
    if (event === "error") {
      setError(String(payload.message ?? "error"));
    }
  }

  async function downloadReport() {
    const res = await fetch("/api/quality", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode,
        query,
        lpId,
        product,
        locale,
        format: "html",
      }),
    });
    if (!res.ok) return;
    const html = await res.text();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lp-quality-${(query || lpId || "report").replace(/\s+/g, "-").toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);

    // Also open printable window
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  }

  const runningStep = steps.find((s) => s.uiStatus === "running");
  const doneSteps = steps.filter(
    (s) => s.uiStatus === "done" || s.uiStatus === "warn" || s.uiStatus === "skipped",
  );
  const pct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.index / progress.total) * 100))
      : doneSteps.length && steps.length
        ? Math.min(100, Math.round((doneSteps.length / Math.max(steps.length, 1)) * 100))
        : 0;

  // While running: freeze the rest of the UI and only show live status + current item.
  if (running) {
    return (
      <div
        className="fixed inset-0 z-[70] flex items-stretch justify-center bg-[#0c1222]/72 px-3 py-3 backdrop-blur-[2px] sm:px-6 sm:py-8"
        role="dialog"
        aria-modal="true"
        aria-label={t("quality.focus.title")}
      >
        <section className="panel flex max-h-[100dvh] w-full max-w-2xl flex-col overflow-hidden animate-rise shadow-[0_24px_80px_rgba(12,18,34,0.45)] sm:max-h-[min(100dvh,920px)]">
          <div className="border-b border-line bg-navy px-4 py-4 text-foam sm:px-6">
            <p className="text-[10px] uppercase tracking-[0.18em] text-teal-soft">
              {t("quality.kicker")}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl">
              {t("quality.focus.title")}
            </h2>
            <p className="mt-1 break-words text-sm text-slate">
              {query || lpId}
              {product ? ` · ${product}` : ""}
            </p>
            <p className="mt-2 text-xs text-teal-soft">{t("quality.focus.locked")}</p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            {error && (
              <p className="rounded-md bg-amber-soft px-3 py-2 text-sm text-amber">{error}</p>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("quality.focus.live")}
              </p>
              <p className="mt-2 rounded-md border border-line bg-white/90 px-3 py-3 text-sm text-navy-2">
                {liveMsg || t("quality.running")}
              </p>
            </div>

            {apiPrefetch && <ApiPrefetchPanel inventory={apiPrefetch} compact />}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("quality.focus.current")}
              </p>
              <div className="mt-2 rounded-md border border-teal/40 bg-teal-soft/40 px-3 py-3">
                <p className="font-semibold text-navy">
                  {currentItem || runningStep?.title || t("quality.focus.waiting")}
                </p>
                {runningStep?.action ? (
                  <p className="mt-1 line-clamp-3 text-sm text-mist">{runningStep.action}</p>
                ) : null}
                {progress ? (
                  <p className="mt-2 font-mono text-xs text-teal">
                    {progress.index}/{progress.total}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wide text-teal">
                  {t("quality.focus.progress")}
                </span>
                <span className="font-mono text-mist">{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate/60">
                <div
                  className="h-full rounded-full bg-teal transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {doneSteps.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("quality.focus.completed")}
                </p>
                <ul className="mt-2 max-h-40 space-y-1.5 overflow-y-auto text-sm">
                  {doneSteps.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded border border-line/70 bg-foam/80 px-2.5 py-1.5"
                    >
                      <span className="min-w-0 truncate text-navy-2">
                        <span className="font-mono text-xs text-mist">{s.index}.</span> {s.title}
                      </span>
                      <span
                        className={`chip shrink-0 ${
                          s.uiStatus === "skipped"
                            ? "bg-slate/30 text-mist"
                            : s.uiStatus === "warn"
                              ? "bg-amber-soft text-amber"
                              : "bg-teal-soft text-teal"
                        }`}
                      >
                        {s.uiStatus === "skipped"
                          ? t("quality.status.skipped")
                          : s.uiStatus === "warn"
                            ? t("quality.status.warn")
                            : t("quality.status.done")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lpCards.length > 0 && (
              <p className="text-xs text-mist">
                {t("quality.focus.lp")}: {lpCards.length}
                {currentItem ? ` · ${currentItem}` : ""}
              </p>
            )}
            <div ref={logEndRef} />
          </div>
        </section>
      </div>
    );
  }

  return (
    <section className="panel animate-rise overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line bg-navy px-3 py-3 text-foam sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.18em] text-teal-soft">
            {t("quality.kicker")}
          </p>
          <h2 className="break-words font-display text-xl sm:text-2xl">
            {t("quality.title")} · {query || lpId}
          </h2>
          {liveMsg && <p className="mt-1 text-xs text-slate">{liveMsg}</p>}
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
          <button
            type="button"
            disabled={running}
            onClick={() => void run()}
            className="touch-target w-full rounded-lg bg-teal px-3 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
          >
            {running ? t("quality.running") : report ? t("quality.rerun") : t("quality.start")}
          </button>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
            <button
              type="button"
              disabled={!report && steps.length === 0}
              onClick={() => void downloadReport()}
              className="touch-target rounded-lg border border-slate/40 bg-white/10 px-3 text-sm hover:bg-white/20 disabled:opacity-40"
            >
              {t("quality.download")}
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="touch-target rounded-lg border border-slate/40 px-3 text-sm hover:bg-white/10"
              >
                {t("quality.close")}
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p className="bg-amber-soft px-4 py-2 text-sm text-amber">{error}</p>
      )}

      <div className="space-y-3 px-3 py-4 sm:px-5">
        {steps.length === 0 && !running && (
          <p className="text-sm text-mist">{t("quality.idle")}</p>
        )}

        {(apiPrefetch || report?.apiPrefetch) && (
          <ApiPrefetchPanel inventory={apiPrefetch ?? report!.apiPrefetch!} />
        )}

        {report?.metricsScorecard && (
          <QualityMetricsScorecardPanel
            scorecard={report.metricsScorecard}
            apiPrefetch={apiPrefetch ?? report.apiPrefetch}
          />
        )}

        {(strategy || report?.quotingStrategy) && (
          <QuotingStrategyPanel
            strategy={strategy ?? report!.quotingStrategy!}
            integration={report?.integrationFeasibility}
          />
        )}

        {report?.liveApi?.candles?.bars?.length ? (
          <QualityHistoryKlinePanel candles={report.liveApi.candles} locale={locale} />
        ) : null}

        {/* Standalone integration list only when there is no strategy table (e.g. single-LP mode). */}
        {report?.integrationFeasibility &&
          !(strategy || report.quotingStrategy) && (
            <IntegrationFeasibilityPanel feasibility={report.integrationFeasibility} />
          )}

        {(() => {
          const allCards = lpCards.length ? lpCards : report?.lpCards ?? [];
          const strategySlugs = new Set(
            (strategy ?? report?.quotingStrategy)?.legs.map((l) => l.slug) ?? [],
          );
          // Prefer strategy table as the single LP roster; only show leftover cards.
          const leftover = strategySlugs.size
            ? allCards.filter((c) => !strategySlugs.has(c.slug))
            : allCards;
          return leftover.length > 0 ? <QualityLpCardList cards={leftover} /> : null;
        })()}

        {steps.length > 0 && (
          <div className="rounded-xl border border-line bg-white/50">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 px-3 py-3 text-left sm:px-4"
              onClick={() => setStepsOpen((v) => !v)}
              aria-expanded={stepsOpen}
            >
              <span className="text-sm font-semibold text-navy">
                {t("quality.stepsLog")} ({steps.length})
              </span>
              <span className="text-xs text-teal">
                {stepsOpen ? t("quality.collapse") : t("quality.expand")}
              </span>
            </button>
            {stepsOpen && (
              <div className="space-y-3 border-t border-line px-3 py-3 sm:px-4">
                {steps.map((s) => (
                  <article
                    key={s.id}
                    className={`rounded-xl border px-3 py-3 sm:px-4 ${
                      s.uiStatus === "running"
                        ? "border-teal bg-teal-soft/40"
                        : s.uiStatus === "skipped"
                          ? "border-slate/40 bg-slate/10 opacity-90"
                          : s.uiStatus === "warn"
                            ? "border-amber/40 bg-amber-soft/40"
                            : "border-line bg-foam/80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="min-w-0 flex-1 break-words font-semibold text-navy">
                        <span className="font-mono text-xs text-teal">{s.index}.</span> {s.title}
                      </h3>
                      <span
                        className={`chip ${
                          s.uiStatus === "running"
                            ? "bg-teal text-white"
                            : s.uiStatus === "skipped"
                              ? "bg-slate/30 text-mist"
                              : s.uiStatus === "warn"
                                ? "bg-amber-soft text-amber"
                                : "bg-teal-soft text-teal"
                        }`}
                      >
                        {s.uiStatus === "running"
                          ? t("quality.status.running")
                          : s.uiStatus === "skipped"
                            ? t("quality.status.skipped")
                            : s.uiStatus === "warn"
                              ? t("quality.status.warn")
                              : t("quality.status.done")}
                      </span>
                    </div>
                    <QualityStepBody step={s} />
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {report?.dataBottleneck.hit && (
          <div
            className="rounded-xl border border-amber/40 bg-amber-soft/50 px-4 py-3"
            role="status"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-amber">
              {t("quality.bottleneck")}
            </p>
            <p className="mt-1 text-sm text-navy-2">{report.dataBottleneck.message}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-mist">
              {t("quality.bottleneck.gaps")}
            </p>
            <ul className="mt-1 list-disc pl-4 text-sm text-navy-2">
              {report.dataBottleneck.gaps.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
        )}

        {report && (
          <div
            className={`rounded-xl border px-4 py-4 ${
              report.overallBand === "green"
                ? "border-emerald-300 bg-emerald-50/80"
                : report.overallBand === "yellow"
                  ? "border-amber/40 bg-amber-soft/40"
                  : "border-rose-300 bg-rose-50/80"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">
              {t("quality.verdict")}
              {report.product ? ` · ${report.product}` : ""}
            </p>
            {/* Subject chips duplicate the strategy legs table — only show when no strategy roster. */}
            {report.subjects.length > 0 && !report.quotingStrategy && (
              <div className="mt-2 flex flex-wrap gap-2">
                {report.subjects.map((s) => (
                  <span
                    key={s.slug}
                    className={`inline-flex items-center gap-2 rounded-lg border bg-white/90 px-2 py-1 text-xs ${bandClass(s.band)}`}
                    title={s.reason}
                  >
                    <LpLogo lp={{ slug: s.slug, name: s.name, logoUrl: s.logoUrl }} size="sm" />
                    <span className="font-medium text-navy">{s.name}</span>
                    <span className="font-mono font-semibold">
                      {s.score}
                    </span>
                  </span>
                ))}
              </div>
            )}
            <p className={`mt-2 font-display text-2xl ${bandTextClass(report.overallBand)}`}>
              {t("quality.score")}: {report.overallScore}/100
              <span
                className={`ml-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(report.overallBand)}`}
              >
                {scoreBandLabel(report.overallBand, locale)}
              </span>
            </p>
            <p className="mt-1 text-xs text-mist">{t("quality.bands")}</p>
            <p className="mt-2 text-sm text-navy-2">{report.verdict}</p>
            {report.liveFindings?.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("quality.evidence")}
                </p>
                <ul className="mt-1 list-disc pl-4 text-sm text-navy-2">
                  {report.liveFindings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-teal">{t("quality.pros")}</p>
                <ul className="mt-1 list-disc pl-4 text-sm">
                  {report.summaryPros.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber">{t("quality.cons")}</p>
                <ul className="mt-1 list-disc pl-4 text-sm">
                  {report.summaryCons.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-3 text-xs text-mist">{report.disclaimer}</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </section>
  );
}
