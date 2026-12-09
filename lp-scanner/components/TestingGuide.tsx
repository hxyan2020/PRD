"use client";

import {
  FINAL_METHODOLOGY,
  GUIDE_INTRO,
  GUIDE_SECTIONS,
  GUIDE_SOURCES,
  METRICS,
  PHASES,
  SCORECARD_HINTS,
  TEST_MODES,
} from "@/lib/data/lp-quality-testing";
import { useI18n } from "@/lib/i18n/context";
import { isZh, zhForLocale } from "@/lib/i18n/locale";

export function TestingGuide() {
  const { t, locale } = useI18n();
  const zh = isZh(locale);
  const z = (s: string) => zhForLocale(locale, s);
  const zList = (items: string[]) => items.map((s) => zhForLocale(locale, s));

  return (
    <div className="space-y-8">
      <header className="panel relative overflow-hidden px-4 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden">
          <div className="h-full w-1/3 bg-teal/70 animate-scan" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          {t("nav.testing")}
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-2xl leading-tight text-navy sm:text-5xl">
          {zh ? z(GUIDE_INTRO.titleZh) : GUIDE_INTRO.titleEn}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-mist sm:text-base">
          {zh ? z(GUIDE_INTRO.leadZh) : GUIDE_INTRO.leadEn}
        </p>
        <p className="mt-3 text-xs text-mist">
          {t("testing.updated")} {GUIDE_INTRO.updatedAt} · {t("testing.researchNote")}
        </p>
      </header>

      <nav className="panel flex gap-2 overflow-x-auto px-3 py-3 text-sm sm:flex-wrap sm:overflow-visible sm:px-4">
        <a
          href={`#${FINAL_METHODOLOGY.id}`}
          className="shrink-0 rounded-lg border border-teal/40 bg-teal/5 px-3 py-1.5 font-medium text-teal hover:border-teal"
        >
          {t("testing.methodology")}
        </a>
        {GUIDE_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-navy-2 hover:border-teal hover:text-teal"
          >
            {zh ? z(s.titleZh) : s.titleEn}
          </a>
        ))}
        <a
          href="#metrics"
          className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-navy-2 hover:border-teal hover:text-teal"
        >
          {t("testing.metrics")}
        </a>
        <a
          href="#phases"
          className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-navy-2 hover:border-teal hover:text-teal"
        >
          {t("testing.phases")}
        </a>
        <a
          href="#scorecard"
          className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-navy-2 hover:border-teal hover:text-teal"
        >
          {t("testing.scorecard")}
        </a>
      </nav>

      <section
        id={FINAL_METHODOLOGY.id}
        className="panel scroll-mt-24 space-y-5 p-4 sm:p-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
            {t("testing.methodology.kicker")}
          </p>
          <h2 className="mt-1 font-display text-xl text-navy sm:text-2xl">
            {zh ? z(FINAL_METHODOLOGY.titleZh) : FINAL_METHODOLOGY.titleEn}
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-navy-2">
            {(zh ? zList(FINAL_METHODOLOGY.principleZh) : FINAL_METHODOLOGY.principleEn).map(
              (p, i) => (
                <p key={i}>{p}</p>
              ),
            )}
          </div>
        </div>

        <div className="rounded-xl border border-teal/30 bg-teal/5 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal">
            {t("testing.methodology.pipeline")}
          </p>
          <p className="mt-1 font-display text-base text-navy sm:text-lg">
            {zh ? z(FINAL_METHODOLOGY.pipelineZh) : FINAL_METHODOLOGY.pipelineEn}
          </p>
          <p className="mt-2 text-sm text-navy-2">
            <span className="font-semibold text-navy">{t("testing.methodology.vantage")}: </span>
            {zh ? z(FINAL_METHODOLOGY.pipelineShortZh) : FINAL_METHODOLOGY.pipelineShortEn}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy">{t("testing.methodology.modes")}</h3>
          <div className="mt-3 space-y-3 md:hidden">
            {TEST_MODES.map((m) => (
              <article key={m.modeEn} className="rounded-xl border border-line bg-foam/80 p-3">
                <h4 className="font-semibold text-navy">{zh ? z(m.modeZh) : m.modeEn}</h4>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("testing.col.provider")}
                </p>
                <p className="text-sm text-navy-2">{zh ? z(m.providerZh) : m.providerEn}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal">
                  {t("testing.col.tests")}
                </p>
                <p className="text-sm text-mist">{zh ? z(m.testsZh) : m.testsEn}</p>
              </article>
            ))}
          </div>
          <div className="table-scroll mt-3 hidden md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate/50 text-xs uppercase tracking-wide text-mist">
                <tr>
                  <th className="px-4 py-3">{t("testing.col.mode")}</th>
                  <th className="px-4 py-3">{t("testing.col.provider")}</th>
                  <th className="px-4 py-3">{t("testing.col.tests")}</th>
                </tr>
              </thead>
              <tbody>
                {TEST_MODES.map((m) => (
                  <tr key={m.modeEn} className="border-t border-line/70 align-top">
                    <td className="px-4 py-3 font-semibold text-navy">
                      {zh ? z(m.modeZh) : m.modeEn}
                    </td>
                    <td className="px-4 py-3 text-navy-2">
                      {zh ? z(m.providerZh) : m.providerEn}
                    </td>
                    <td className="px-4 py-3 text-mist">{zh ? z(m.testsZh) : m.testsEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy">{t("testing.methodology.caveats")}</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-navy-2">
            {(zh ? zList(FINAL_METHODOLOGY.caveatsZh) : FINAL_METHODOLOGY.caveatsEn).map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="space-y-5">
        {GUIDE_SECTIONS.map((s) => {
          const bullets = zh ? (s.bulletsZh ? zList(s.bulletsZh) : s.bulletsZh) : s.bulletsEn;
          return (
            <section key={s.id} id={s.id} className="panel scroll-mt-24 p-4 sm:p-6">
              <h2 className="font-display text-xl text-navy sm:text-2xl">
                {zh ? z(s.titleZh) : s.titleEn}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-navy-2">
                {(zh ? zList(s.bodyZh) : s.bodyEn).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {bullets && bullets.length > 0 ? (
                <div className="mt-4 rounded-xl border border-teal/25 bg-teal/5 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                    {t("testing.section.checklist")}
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-navy-2">
                    {bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <section id="metrics" className="panel scroll-mt-24 overflow-hidden">
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <h2 className="font-display text-xl text-navy sm:text-2xl">{t("testing.metrics")}</h2>
          <p className="mt-1 text-sm text-mist">{t("testing.metricsSub")}</p>
        </div>
        <div className="space-y-3 p-3 md:hidden">
          {METRICS.map((m) => (
            <article key={m.metricEn} className="rounded-xl border border-line bg-foam/80 p-3">
              <h3 className="font-semibold text-navy">{zh ? z(m.metricZh) : m.metricEn}</h3>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal">
                {t("testing.col.what")}
              </p>
              <p className="text-sm text-navy-2">{zh ? z(m.whatZh) : m.whatEn}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal">
                {t("testing.col.how")}
              </p>
              <p className="text-sm text-navy-2">{zh ? z(m.howZh) : m.howEn}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal">
                {t("testing.col.target")}
              </p>
              <p className="text-sm text-mist">{zh ? z(m.targetZh) : m.targetEn}</p>
            </article>
          ))}
        </div>
        <div className="table-scroll hidden md:block">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate/50 text-xs uppercase tracking-wide text-mist">
              <tr>
                <th className="px-4 py-3">{t("testing.col.metric")}</th>
                <th className="px-4 py-3">{t("testing.col.what")}</th>
                <th className="px-4 py-3">{t("testing.col.how")}</th>
                <th className="px-4 py-3">{t("testing.col.target")}</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m) => (
                <tr key={m.metricEn} className="border-t border-line/70 align-top">
                  <td className="px-4 py-3 font-semibold text-navy">
                    {zh ? z(m.metricZh) : m.metricEn}
                  </td>
                  <td className="px-4 py-3 text-navy-2">{zh ? z(m.whatZh) : m.whatEn}</td>
                  <td className="px-4 py-3 text-navy-2">{zh ? z(m.howZh) : m.howEn}</td>
                  <td className="px-4 py-3 text-mist">{zh ? z(m.targetZh) : m.targetEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="phases" className="panel scroll-mt-24 p-5 sm:p-6">
        <h2 className="font-display text-2xl text-navy">{t("testing.phases")}</h2>
        <p className="mt-1 text-sm text-mist">{t("testing.phasesSub")}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {PHASES.map((p) => (
            <article key={p.phaseEn} className="rounded-xl border border-line bg-foam/70 p-4">
              <h3 className="font-display text-xl text-navy">
                {zh ? z(p.phaseZh) : p.phaseEn}
              </h3>
              <p className="mt-1 text-sm text-teal">
                {zh ? z(p.goalZh) : p.goalEn}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-navy-2">
                {(zh ? zList(p.actionsZh) : p.actionsEn).map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="scorecard" className="panel scroll-mt-24 p-5 sm:p-6">
        <h2 className="font-display text-2xl text-navy">
          {zh ? z(SCORECARD_HINTS.titleZh) : SCORECARD_HINTS.titleEn}
        </h2>
        <p className="mt-2 text-sm text-mist">{t("testing.scorecardSub")}</p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-navy-2">
          {(zh ? zList(SCORECARD_HINTS.itemsZh) : SCORECARD_HINTS.itemsEn).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      </section>

      <section className="panel p-5 sm:p-6">
        <h2 className="font-display text-2xl text-navy">{t("testing.sources")}</h2>
        <p className="mt-1 text-sm text-mist">{t("testing.sourcesSub")}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {GUIDE_SOURCES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-teal underline decoration-teal/30 hover:decoration-teal"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
