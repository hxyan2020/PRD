"use client";

import { Fragment, useState } from "react";
import { LpLogo } from "@/components/LpLogo";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import type { IntegrationFeasibility, LpIntegrationProfile } from "@/lib/lp-integration";
import type { QuoteApiPaste, QuotingStrategy } from "@/lib/quoting-strategy";
import type { ScoreBand } from "@/lib/quality-research";

function bandClass(band: ScoreBand): string {
  if (band === "green") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (band === "yellow") return "bg-amber-soft text-amber border-amber/40";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

const ROLE_KEY: Record<QuotingStrategy["legs"][0]["role"], MessageKey> = {
  primary: "quality.role.primary",
  secondary: "quality.role.secondary",
  backup: "quality.role.backup",
  aggregator: "quality.role.aggregator",
};

const MODE_KEY: Record<QuotingStrategy["mode"], MessageKey> = {
  aggregation: "quality.strategy.agg",
  cascade: "quality.strategy.cascade",
  single: "quality.strategy.single",
};

export function QuotingStrategyPanel({
  strategy,
  integration,
}: {
  strategy: QuotingStrategy;
  /** Folded into per-leg expand — not shown as a second LP list. */
  integration?: IntegrationFeasibility | null;
}) {
  const { t } = useI18n();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const modeChip = t(MODE_KEY[strategy.mode]);
  const weightLabel =
    strategy.mode === "aggregation"
      ? t("quality.strategy.weight")
      : strategy.mode === "cascade"
        ? t("quality.strategy.priorityShare")
        : t("quality.strategy.allocation");

  const quote = strategy.referenceQuote;
  const apis = strategy.quoteApis ?? [];
  const bySlug = new Map((integration?.profiles ?? []).map((p) => [p.slug, p]));

  return (
    <div className="rounded-xl border border-teal/40 bg-teal-soft/30 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.strategy")}
      </p>
      <h3 className="mt-1 font-display text-xl text-navy sm:text-2xl">
        {strategy.headline}
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="inline-flex rounded-full border border-teal/30 bg-white px-2 py-0.5 text-xs font-semibold text-teal">
          {modeChip}
        </span>
        <span className="text-xs text-mist">{strategy.modeLabel}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-navy-2">{strategy.rationale}</p>

      {/* Mobile: stacked cards — avoid 9-col horizontal spreadsheet */}
      <div className="mt-4 space-y-2 md:hidden">
        {strategy.legs.map((leg) => {
          const open = openSlug === leg.slug;
          const profile = bySlug.get(leg.slug);
          return (
            <article
              key={leg.slug}
              className="rounded-lg border border-line/80 bg-white/80 px-3 py-2.5"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 font-mono text-xs text-mist">#{leg.rank}</span>
                <LpLogo
                  lp={{ slug: leg.slug, name: leg.name, logoUrl: leg.logoUrl }}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy">{leg.name}</p>
                  <p className="mt-0.5 text-xs text-navy-2">
                    {t(ROLE_KEY[leg.role])} · {weightLabel}{" "}
                    <span className="font-mono font-semibold text-teal">{leg.weightPct}%</span>
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-slate/50">
                    <span
                      className="block h-full rounded bg-teal"
                      style={{ width: `${Math.min(100, leg.weightPct)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(leg.band)}`}
                    >
                      {leg.score}
                    </span>
                    <ApiConnectCell
                      status={leg.apiConnect}
                      protocols={leg.apiProtocols}
                      docsUrl={leg.apiDocsUrl}
                    />
                    {leg.metricsScore != null && (
                      <span className="font-mono text-xs text-navy">
                        {leg.metricsScore}
                        <span className="text-mist">/100</span>
                      </span>
                    )}
                  </div>
                  {(leg.hoursOpen || leg.hoursClosed) && (
                    <p className="mt-1.5 text-[11px] leading-snug text-mist" title={leg.hoursClosedDetail}>
                      <span className="text-navy">{leg.hoursOpen}</span>
                      {leg.hoursClosed ? ` · ${leg.hoursClosed}` : ""}
                    </p>
                  )}
                </div>
                <div className="shrink-0">
                  {profile ? (
                    <button
                      type="button"
                      className="touch-target rounded-md border border-line px-2 text-xs text-teal hover:border-teal"
                      aria-expanded={open}
                      onClick={() => setOpenSlug(open ? null : leg.slug)}
                    >
                      {open ? "▾" : "▸"}
                    </button>
                  ) : null}
                </div>
              </div>
              {open && profile ? (
                <div className="mt-2 border-t border-line/60 pt-2">
                  <IntegrationInline profile={profile} />
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-mist">
            <tr>
              <th className="py-1 pr-3">#</th>
              <th className="py-1 pr-3">{t("col.name")}</th>
              <th className="py-1 pr-3">{t("quality.strategy.role")}</th>
              <th className="py-1 pr-3">{weightLabel}</th>
              <th className="py-1 pr-3">{t("quality.score")}</th>
              <th className="py-1 pr-3">{t("col.hours")}</th>
              <th className="py-1 pr-3">{t("col.apiConnect")}</th>
              <th className="py-1 pr-3">{t("col.metrics")}</th>
              <th className="py-1">{t("quality.strategy.detail")}</th>
            </tr>
          </thead>
          <tbody>
            {strategy.legs.map((leg) => {
              const open = openSlug === leg.slug;
              const profile = bySlug.get(leg.slug);
              return (
                <Fragment key={leg.slug}>
                  <tr className="border-t border-line/60">
                    <td className="py-2 pr-3 font-mono text-xs text-mist">{leg.rank}</td>
                    <td className="py-2 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <LpLogo
                          lp={{ slug: leg.slug, name: leg.name, logoUrl: leg.logoUrl }}
                          size="sm"
                        />
                        <span className="font-medium text-navy">{leg.name}</span>
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-navy-2">{t(ROLE_KEY[leg.role])}</td>
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-teal">{leg.weightPct}%</span>
                        <span className="h-1.5 w-16 overflow-hidden rounded bg-slate/50">
                          <span
                            className="block h-full rounded bg-teal"
                            style={{ width: `${Math.min(100, leg.weightPct)}%` }}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(leg.band)}`}
                      >
                        {leg.score}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      {leg.hoursOpen || leg.hoursClosed ? (
                        <div className="max-w-[10rem]" title={leg.hoursClosedDetail}>
                          <p className="text-navy">
                            <span className="text-[10px] uppercase text-mist">{t("col.hours.open")}</span>{" "}
                            {leg.hoursOpen}
                          </p>
                          <p className="mt-0.5 text-[11px] text-amber">
                            <span className="text-[10px] uppercase text-mist">{t("col.hours.closed")}</span>{" "}
                            {leg.hoursClosed}
                          </p>
                        </div>
                      ) : (
                        <span className="text-mist">—</span>
                      )}
                    </td>
                    <td className="py-2 pr-3">
                      <ApiConnectCell
                        status={leg.apiConnect}
                        protocols={leg.apiProtocols}
                        docsUrl={leg.apiDocsUrl}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      {leg.metricsScore != null ? (
                        <div>
                          <span className="font-mono font-semibold text-navy">{leg.metricsScore}</span>
                          <span className="text-xs text-mist">/100</span>
                          {leg.metricsDetail && (
                            <p className="mt-0.5 max-w-[14rem] text-[11px] leading-snug text-mist">
                              {leg.metricsDetail}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-mist">—</span>
                      )}
                    </td>
                    <td className="py-2">
                      {profile ? (
                        <button
                          type="button"
                          className="rounded border border-line px-2 py-1 text-xs text-teal hover:border-teal"
                          aria-expanded={open}
                          onClick={() => setOpenSlug(open ? null : leg.slug)}
                        >
                          {open ? t("quality.collapse") : t("quality.strategy.detail")}
                        </button>
                      ) : (
                        <span className="text-mist">—</span>
                      )}
                    </td>
                  </tr>
                  {open && profile ? (
                    <tr className="border-t border-line/40 bg-white/70">
                      <td colSpan={9} className="px-3 py-3">
                        <IntegrationInline profile={profile} />
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {integration?.overallNote && (
        <p className="mt-2 text-xs text-mist">{integration.overallNote}</p>
      )}

      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.strategy.apply")}
      </p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-navy-2">
        {strategy.howToApply.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>

      {(quote || apis.length > 0) && (
        <div className="mt-4 rounded-lg border border-navy/15 bg-white/85 px-3 py-3 sm:px-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal">
            {t("quality.strategy.quoteApis")}
          </p>
          <p className="mt-1 text-xs text-mist">{t("quality.strategy.quoteApisHint")}</p>

          {quote && (
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-lg text-navy">{quote.symbol}</span>
              {quote.mid != null && (
                <span className="font-mono text-sm text-navy">
                  mid=<strong>{quote.mid}</strong>
                </span>
              )}
              {quote.bid != null && quote.ask != null && (
                <span className="font-mono text-sm text-navy-2">
                  bbo={quote.bid}/{quote.ask}
                </span>
              )}
              {quote.spreadBps != null && (
                <span className="font-mono text-xs text-mist">
                  spread={quote.spreadBps.toFixed(2)}bps
                </span>
              )}
              <span className="text-xs text-mist">
                {quote.source} · {quote.asOf}
              </span>
            </div>
          )}

          <ul className="mt-3 space-y-2">
            {apis.map((api) => (
              <QuoteApiRow key={api.url} api={api} />
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-xs text-mist">{strategy.dataNote}</p>
    </div>
  );
}

function IntegrationInline({ profile }: { profile: LpIntegrationProfile }) {
  const { t } = useI18n();
  return (
    <dl className="grid gap-2 text-xs text-navy-2 sm:grid-cols-3">
      <div>
        <dt className="font-semibold uppercase tracking-wide text-teal">
          {t("quality.integration.fees")}
        </dt>
        <dd className="mt-0.5">{profile.fees.howCalculated}</dd>
        {profile.fees.publicScheduleUrl && (
          <dd className="mt-1">
            <a
              href={profile.fees.publicScheduleUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-teal underline-offset-2 hover:underline"
            >
              {profile.fees.publicScheduleUrl}
            </a>
          </dd>
        )}
      </div>
      <div>
        <dt className="font-semibold uppercase tracking-wide text-teal">
          {t("quality.integration.contact")}
        </dt>
        <dd className="mt-0.5">{profile.contact.note}</dd>
        {profile.contact.formUrl && (
          <dd className="mt-1">
            <a
              href={profile.contact.formUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-teal underline-offset-2 hover:underline"
            >
              {profile.contact.formUrl}
            </a>
          </dd>
        )}
      </div>
      <div>
        <dt className="font-semibold uppercase tracking-wide text-teal">
          {t("quality.integration.readiness")}
        </dt>
        <dd className="mt-0.5">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${bandClass(profile.readinessBand)}`}
          >
            {profile.readinessScore}/100
          </span>
          <p className="mt-1 text-mist">{profile.api.summary}</p>
        </dd>
      </div>
    </dl>
  );
}

function ApiConnectCell({
  status,
  protocols,
  docsUrl,
}: {
  status?: "yes" | "no" | "unknown";
  protocols?: string;
  docsUrl?: string;
}) {
  const { t } = useI18n();
  if (!status) return <span className="text-mist">—</span>;
  const label =
    status === "yes"
      ? t("col.apiConnect.yes")
      : status === "no"
        ? t("col.apiConnect.no")
        : t("col.apiConnect.unknown");
  const chip =
    status === "yes"
      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
      : status === "no"
        ? "bg-rose-100 text-rose-800 border-rose-300"
        : "bg-amber-soft text-amber border-amber/40";
  return (
    <div className="max-w-[11rem]">
      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${chip}`}>
        {label}
      </span>
      {protocols && <p className="mt-0.5 text-[11px] text-mist">{protocols}</p>}
      {docsUrl && (
        <a
          href={docsUrl}
          target={docsUrl.startsWith("http") ? "_blank" : undefined}
          rel={docsUrl.startsWith("http") ? "noreferrer" : undefined}
          className="mt-0.5 block truncate text-[11px] text-teal underline-offset-2 hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {docsUrl.replace(/^https?:\/\//, "")}
        </a>
      )}
    </div>
  );
}

function QuoteApiRow({ api }: { api: QuoteApiPaste }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(api.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt(t("quality.strategy.copyPrompt"), api.url);
    }
  }

  return (
    <li className="rounded-md border border-line/80 bg-foam/70 px-2.5 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-navy">{api.label}</p>
          {api.priceNote && (
            <p className="mt-0.5 font-mono text-xs text-teal">{api.priceNote}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void copy()}
          className="touch-target shrink-0 rounded border border-teal/40 bg-teal-soft/50 px-2.5 text-xs font-semibold text-teal hover:border-teal"
        >
          {copied ? t("quality.strategy.copied") : t("quality.strategy.copyUrl")}
        </button>
      </div>
      <p className="mt-1.5 break-all font-mono text-[11px] leading-relaxed text-navy-2 select-all">
        {api.url}
      </p>
    </li>
  );
}
