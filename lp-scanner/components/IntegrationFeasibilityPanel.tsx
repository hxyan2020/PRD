"use client";

import { useI18n } from "@/lib/i18n/context";
import type { IntegrationFeasibility } from "@/lib/lp-integration";
import type { ScoreBand } from "@/lib/quality-research";

function bandClass(band: ScoreBand): string {
  if (band === "green") return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (band === "yellow") return "bg-amber-soft text-amber border-amber/40";
  return "bg-rose-100 text-rose-800 border-rose-300";
}

export function IntegrationFeasibilityPanel({
  feasibility,
}: {
  feasibility: IntegrationFeasibility;
}) {
  const { t } = useI18n();

  return (
    <div className="rounded-xl border border-line bg-foam/90 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.integration")}
      </p>
      <h3 className="mt-1 font-display text-xl text-navy sm:text-2xl">{feasibility.title}</h3>
      <p className="mt-1 text-sm text-navy-2">{feasibility.subtitle}</p>

      <div className="mt-4 space-y-3">
        {feasibility.profiles.map((p) => (
          <article
            key={p.slug}
            className="rounded-lg border border-line bg-white/80 px-3 py-3 sm:px-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-navy">{p.name}</h4>
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${bandClass(p.readinessBand)}`}
              >
                {p.readinessScore}/100 · {t("quality.integration.readiness")}
              </span>
            </div>

            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("quality.integration.api")}
                </dt>
                <dd className="mt-0.5 text-navy-2">{p.api.summary}</dd>
                {p.api.docsUrl && (
                  <dd className="mt-1">
                    <a
                      href={p.api.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-teal underline-offset-2 hover:underline"
                    >
                      {p.api.docsUrl}
                    </a>
                  </dd>
                )}
                {p.api.howToConfirm && (
                  <dd className="mt-1 text-xs text-amber">
                    <span className="font-semibold">{t("quality.howToGet")}: </span>
                    {p.api.howToConfirm}
                  </dd>
                )}
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("quality.integration.fees")}
                </dt>
                <dd className="mt-0.5 text-navy-2">{p.fees.howCalculated}</dd>
                {p.fees.publicScheduleUrl && (
                  <dd className="mt-1">
                    <a
                      href={p.fees.publicScheduleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-teal underline-offset-2 hover:underline"
                    >
                      {p.fees.publicScheduleUrl}
                    </a>
                  </dd>
                )}
                {!p.fees.known && p.fees.howToGet && (
                  <dd className="mt-1 text-xs text-amber">
                    <span className="font-semibold">{t("quality.howToGet")}: </span>
                    {p.fees.howToGet}
                  </dd>
                )}
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("quality.integration.contact")}
                </dt>
                <dd className="mt-0.5 text-navy-2">{p.contact.note}</dd>
                {p.contact.formUrl && (
                  <dd className="mt-1">
                    <a
                      href={p.contact.formUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-teal underline-offset-2 hover:underline"
                    >
                      {p.contact.formUrl}
                    </a>
                  </dd>
                )}
                {p.contact.emails?.map((e) => (
                  <dd key={e} className="mt-0.5 text-xs font-mono text-navy">
                    {e}
                  </dd>
                ))}
                {!p.contact.known && p.contact.howToGet && (
                  <dd className="mt-1 text-xs text-amber">
                    <span className="font-semibold">{t("quality.howToGet")}: </span>
                    {p.contact.howToGet}
                  </dd>
                )}
              </div>
            </dl>
          </article>
        ))}
      </div>

      <p className="mt-3 text-xs text-mist">{feasibility.overallNote}</p>
    </div>
  );
}
