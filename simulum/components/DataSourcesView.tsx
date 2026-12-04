"use client";

import { LanguageCodeList } from "@/components/LanguageFlag";
import { useI18n } from "@/lib/i18n/context";
import type { DataSourceKind } from "@/lib/data/data-sources";
import type { SourceHealthStatus } from "@/lib/source-health";

type SourceRow = {
  id: string;
  name: string;
  kind: DataSourceKind;
  languages: string[];
  homeUrl: string;
  description: string;
  health: {
    status: SourceHealthStatus;
    httpStatus: number | null;
    latencyMs: number | null;
    checkedAt: string;
    lastSuccessAt: string | null;
    detail: string;
  };
};

function kindKey(kind: DataSourceKind): "sources.kind.encyclopedia" | "sources.kind.forum" | "sources.kind.social" | "sources.kind.academia" | "sources.kind.news" {
  switch (kind) {
    case "encyclopedia":
      return "sources.kind.encyclopedia";
    case "forum":
      return "sources.kind.forum";
    case "social":
      return "sources.kind.social";
    case "academia":
      return "sources.kind.academia";
    case "news":
      return "sources.kind.news";
  }
}

function statusKey(
  status: SourceHealthStatus,
): "sources.status.healthy" | "sources.status.degraded" | "sources.status.down" | "sources.status.unknown" {
  switch (status) {
    case "healthy":
      return "sources.status.healthy";
    case "degraded":
      return "sources.status.degraded";
    case "down":
      return "sources.status.down";
    default:
      return "sources.status.unknown";
  }
}

function statusClass(status: SourceHealthStatus): string {
  switch (status) {
    case "healthy":
      return "border-signal/50 bg-signal-soft text-signal";
    case "degraded":
      return "border-ember/50 bg-ember-soft text-ember";
    case "down":
      return "border-line bg-panel/60 text-mist";
    default:
      return "border-line bg-panel/40 text-mist";
  }
}

function formatUtc(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return "—";
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function DataSourcesView({
  sources,
  coverageLanguages,
  refreshedAtUtc,
}: {
  sources: SourceRow[];
  coverageLanguages: string[];
  refreshedAtUtc: string;
}) {
  const { t } = useI18n();

  const counts = {
    total: sources.length,
    healthy: sources.filter((s) => s.health.status === "healthy").length,
    degraded: sources.filter((s) => s.health.status === "degraded").length,
    down: sources.filter((s) => s.health.status === "down").length,
    forumSocial: sources.filter((s) => s.kind === "forum" || s.kind === "social").length,
  };

  const ordered = [...sources].sort((a, b) => {
    const kindOrder: DataSourceKind[] = ["encyclopedia", "forum", "social", "academia", "news"];
    const ka = kindOrder.indexOf(a.kind);
    const kb = kindOrder.indexOf(b.kind);
    if (ka !== kb) return ka - kb;
    return a.name.localeCompare(b.name);
  });

  return (
    <section className="pt-2 sm:pt-8">
      <p className="hud-label">{t("sources.kicker")}</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
        {t("sources.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {t("sources.blurb")}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-4 sm:gap-3">
        <div className="mech-frame bg-signal-soft p-3">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-signal">
            {t("sources.total")}
          </dt>
          <dd className="mt-1 font-display text-2xl tabular-nums text-ink sm:text-3xl">
            {counts.total}
          </dd>
        </div>
        <div className="mech-frame bg-ember-soft p-3">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-ember">
            {t("sources.forumSocial")}
          </dt>
          <dd className="mt-1 font-display text-2xl tabular-nums text-ink sm:text-3xl">
            {counts.forumSocial}
          </dd>
        </div>
        <div className="border border-line/80 bg-panel/40 p-3">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-mist">
            {t("sources.languages")}
          </dt>
          <dd className="mt-2">
            <LanguageCodeList codes={coverageLanguages} size="xs" />
          </dd>
        </div>
        <div className="border border-line/80 bg-panel/40 p-3">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-mist">
            {t("sources.lastRefreshedUtc")}
          </dt>
          <dd className="mt-1 break-all font-mono text-[11px] tabular-nums text-ink sm:text-xs">
            {formatUtc(refreshedAtUtc)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-mist">
        <span className="text-signal">{counts.healthy}</span> {t("sources.status.healthy")}
        <span className="mx-2 text-line" aria-hidden>
          ·
        </span>
        <span className="text-ember">{counts.degraded}</span> {t("sources.status.degraded")}
        <span className="mx-2 text-line" aria-hidden>
          ·
        </span>
        <span>{counts.down}</span> {t("sources.status.down")}
      </p>

      {ordered.length === 0 ? (
        <p className="mt-10 text-mist">{t("sources.empty")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line sm:mt-8">
          {ordered.map((source) => (
            <li key={source.id} className="py-4 sm:py-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={source.homeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-display text-lg text-ink transition hover:text-signal sm:text-xl"
                    >
                      {source.name}
                    </a>
                    <span className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mist">
                      {t(kindKey(source.kind))}
                    </span>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {source.description}
                  </p>
                  <div className="mt-3">
                    <LanguageCodeList codes={source.languages} size="xs" />
                  </div>
                </div>

                <div className="shrink-0 space-y-2 sm:min-w-[14rem] sm:text-right">
                  <p className="hud-label">{t("sources.health")}</p>
                  <p
                    className={`inline-flex items-center border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${statusClass(
                      source.health.status,
                    )}`}
                  >
                    {t(statusKey(source.health.status))}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-mist">
                    {t("sources.lastRefreshedUtc")}
                  </p>
                  <p className="break-all font-mono text-[11px] tabular-nums text-ink">
                    {formatUtc(source.health.lastSuccessAt ?? source.health.checkedAt)}
                  </p>
                  {source.health.latencyMs != null ? (
                    <p className="font-mono text-[10px] text-mist">
                      {source.health.latencyMs} ms
                      {source.health.httpStatus != null
                        ? ` · HTTP ${source.health.httpStatus}`
                        : ""}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
