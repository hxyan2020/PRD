"use client";

import { QualityBarChart } from "@/components/QualityBarChart";
import { QualityCandleChart } from "@/components/QualityCandleChart";
import { QualityEmptyChart } from "@/components/QualityEmptyChart";
import { QualityLineChart } from "@/components/QualityLineChart";
import { QualityTableChart } from "@/components/QualityTableChart";
import { TypingText } from "@/components/TypingText";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import type { QualityChart, QualityDataSource, QualityStep } from "@/lib/quality-research";

function renderChart(c: QualityChart) {
  if (c.kind === "candles") return <QualityCandleChart key={c.id} chart={c} />;
  if (c.kind === "table") return <QualityTableChart key={c.id} chart={c} />;
  if (c.kind === "line") return <QualityLineChart key={c.id} chart={c} />;
  if (c.kind === "empty") return <QualityEmptyChart key={c.id} chart={c} />;
  return <QualityBarChart key={c.id} chart={c} />;
}

type UiStatus = "pending" | "running" | "done" | "warn" | "skipped";

type Props = {
  step: QualityStep & { uiStatus: UiStatus };
};

function accessChip(
  access: QualityDataSource["access"],
  t: (k: MessageKey) => string,
): string | null {
  if (access === "open") return t("quality.access.open");
  if (access === "paid") return t("quality.access.paid");
  if (access === "closed") return t("quality.access.closed");
  return null;
}

function DataSourceList({ sources }: { sources: QualityDataSource[] }) {
  const { t } = useI18n();
  if (!sources.length) return null;
  const withUrl = sources.filter((ds) => ds.url);
  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.dataSources")}
      </p>
      {withUrl.length > 0 && (
        <div className="rounded-md border border-teal/25 bg-teal-soft/30 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-teal">
            {t("quality.dataLinks")}
          </p>
          <ul className="mt-1 space-y-1">
            {withUrl.map((ds) => (
              <li key={`link-${ds.id}`} className="text-xs">
                <span className="mr-1 text-navy-2">{ds.name}:</span>
                <a
                  href={ds.url}
                  target={ds.url!.startsWith("http") ? "_blank" : undefined}
                  rel={ds.url!.startsWith("http") ? "noreferrer" : undefined}
                  className="break-all font-medium text-teal underline-offset-2 hover:underline"
                >
                  {ds.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="space-y-2">
        {sources.map((ds) => (
          <li
            key={ds.id}
            className={`rounded-md border px-3 py-2 text-sm ${
              ds.available
                ? "border-emerald-200 bg-emerald-50/70"
                : ds.access === "paid"
                  ? "border-rose-200 bg-rose-50/50"
                  : "border-amber/30 bg-amber-soft/40"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-navy">{ds.name}</span>
              <span
                className={`chip text-[10px] ${
                  ds.available
                    ? "bg-emerald-100 text-emerald-800"
                    : ds.access === "paid"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-soft text-amber"
                }`}
              >
                {ds.available
                  ? t("quality.dataAvailable")
                  : accessChip(ds.access, t) ?? t("quality.dataUnavailable")}
              </span>
            </div>
            {ds.note && <p className="mt-1 text-xs text-mist">{ds.note}</p>}
            {ds.url ? (
              <p className="mt-1 text-xs">
                <span className="font-semibold text-teal">{t("quality.dataLinks")}: </span>
                <a
                  href={ds.url}
                  target={ds.url.startsWith("http") ? "_blank" : undefined}
                  rel={ds.url.startsWith("http") ? "noreferrer" : undefined}
                  className="break-all text-teal underline-offset-2 hover:underline"
                >
                  {ds.url}
                </a>
              </p>
            ) : (
              <p className="mt-1 text-xs text-amber">
                {t("quality.dataUnavailable")} — {t("quality.howToGet")} required
              </p>
            )}
            {!ds.available && ds.howToGet && (
              <p className="mt-1 text-xs leading-relaxed text-navy-2">
                <span className="font-semibold text-amber">{t("quality.howToGet")}: </span>
                {ds.howToGet}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QualityStepBody({ step }: Props) {
  const { t } = useI18n();
  const running = step.uiStatus === "running";
  const skipped = step.uiStatus === "skipped" || step.status === "skipped";
  const finished = step.uiStatus === "done" || step.uiStatus === "warn" || skipped;
  const analysis = step.analysis || step.result;

  return (
    <>
      {skipped && (step.skipReason || step.result) && (
        <p className="mt-2 rounded-md border border-slate/40 bg-slate/10 px-3 py-2 text-sm text-navy-2">
          <span className="font-semibold text-mist">{t("quality.status.skipped")}: </span>
          {step.skipReason || step.result}
        </p>
      )}

      {!skipped && (
        <p className="mt-2 text-sm text-mist">
          <span className="font-medium text-navy-2">{t("quality.action")}: </span>
          <TypingText text={step.action} active={running || finished} cps={running ? 56 : 72} />
        </p>
      )}

      {finished && !skipped && step.result && (
        <p className="mt-1 text-sm text-navy-2">
          <span className="font-medium">{t("quality.result")}: </span>
          <TypingText text={step.result} active cps={52} />
        </p>
      )}

      {finished && !skipped && analysis && (
        <p className="mt-2 text-sm leading-relaxed text-navy-2">
          <span className="font-medium text-teal">{t("quality.analysis")}: </span>
          <TypingText text={analysis} active cps={44} />
        </p>
      )}

      {finished && step.details.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-navy-2">
          {step.details.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      )}

      {finished && (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal">
            {t("quality.charts")}
          </p>
          {(step.charts?.length ?? 0) > 0 ? (
            <div className="grid gap-2 sm:grid-cols-1">{step.charts!.map(renderChart)}</div>
          ) : (
            <div className="rounded-md border border-dashed border-rose-300 bg-rose-50/40 px-3 py-2 text-sm text-navy-2">
              {t("quality.chartEmpty")}: {t("quality.chartEmpty.stepDefault")}
            </div>
          )}
        </div>
      )}

      {finished && step.dataSources && <DataSourceList sources={step.dataSources} />}

      {finished && (step.pros.length > 0 || step.cons.length > 0) && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-teal-soft/50 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">
              {t("quality.pros")}
            </p>
            <ul className="mt-1 list-disc pl-4 text-sm text-navy-2">
              {step.pros.length ? step.pros.map((p, i) => <li key={i}>{p}</li>) : <li>—</li>}
            </ul>
          </div>
          <div className="rounded-lg bg-amber-soft/60 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber">
              {t("quality.cons")}
            </p>
            <ul className="mt-1 list-disc pl-4 text-sm text-navy-2">
              {step.cons.length ? step.cons.map((c, i) => <li key={i}>{c}</li>) : <li>—</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
