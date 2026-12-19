"use client";

import { DEPT_NEEDS, ROADMAP_INTRO, ROADMAP_PHASES } from "@/lib/data/roadmap";
import { useI18n } from "@/lib/i18n/context";
import { isZh, zhForLocale } from "@/lib/i18n/locale";

const STATUS_STYLE: Record<(typeof ROADMAP_PHASES)[number]["status"], string> = {
  now: "border-teal/40 bg-teal/10 text-teal",
  near: "border-navy/25 bg-navy/5 text-navy",
  next: "border-amber/40 bg-amber-soft text-amber",
  later: "border-line bg-slate/40 text-mist",
};

export function RoadmapBoard() {
  const { t, locale } = useI18n();
  const zh = isZh(locale);
  const z = (s: string) => zhForLocale(locale, s);

  return (
    <div className="space-y-8">
      <header className="panel relative overflow-hidden px-4 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden">
          <div className="h-full w-1/3 bg-teal/70 animate-scan" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          {t("nav.roadmap")}
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-2xl leading-tight text-navy sm:text-5xl">
          {zh ? z(ROADMAP_INTRO.titleZh) : ROADMAP_INTRO.titleEn}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-mist sm:text-base">
          {zh ? z(ROADMAP_INTRO.leadZh) : ROADMAP_INTRO.leadEn}
        </p>
      </header>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <h2 className="font-display text-xl text-navy sm:text-2xl">{t("roadmap.phases")}</h2>
          <p className="text-xs text-mist">{t("roadmap.phases.hint")}</p>
        </div>

        <ol className="grid gap-3 lg:grid-cols-2">
          {ROADMAP_PHASES.map((phase, i) => (
            <li key={phase.id} id={phase.id} className="panel scroll-mt-24 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-mist">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${STATUS_STYLE[phase.status]}`}
                >
                  {t(`roadmap.status.${phase.status}` as "roadmap.status.now")}
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg text-navy sm:text-xl">
                {zh ? z(phase.titleZh) : phase.titleEn}
              </h3>
              <p className="mt-1 text-sm text-mist">
                {zh ? z(phase.summaryZh) : phase.summaryEn}
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-navy-2">
                {(zh ? phase.itemsZh : phase.itemsEn).map((item) => (
                  <li key={item}>{zh ? z(item) : item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <h2 className="font-display text-xl text-navy sm:text-2xl">{t("roadmap.depts")}</h2>
          <p className="text-xs text-mist">{t("roadmap.depts.hint")}</p>
        </div>

        {/* Mobile: stacked */}
        <div className="space-y-3 md:hidden">
          {DEPT_NEEDS.map((d) => (
            <article key={d.id} className="panel p-4">
              <h3 className="font-display text-lg text-navy">
                {zh ? z(d.deptZh) : d.deptEn}
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                    {t("roadmap.col.owns")}
                  </dt>
                  <dd className="text-navy-2">{zh ? z(d.ownsZh) : d.ownsEn}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                    {t("roadmap.col.needsFromUs")}
                  </dt>
                  <dd className="text-navy-2">
                    {zh ? z(d.needsFromUsZh) : d.needsFromUsEn}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-teal">
                    {t("roadmap.col.blocks")}
                  </dt>
                  <dd className="text-mist">{zh ? z(d.blocksZh) : d.blocksEn}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        {/* Desktop: table */}
        <div className="panel hidden overflow-hidden md:block">
          <div className="table-scroll">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate/50 text-xs uppercase tracking-wide text-mist">
                <tr>
                  <th className="px-4 py-3">{t("roadmap.col.dept")}</th>
                  <th className="px-4 py-3">{t("roadmap.col.owns")}</th>
                  <th className="px-4 py-3">{t("roadmap.col.needsFromUs")}</th>
                  <th className="px-4 py-3">{t("roadmap.col.blocks")}</th>
                </tr>
              </thead>
              <tbody>
                {DEPT_NEEDS.map((d) => (
                  <tr key={d.id} className="border-t border-line/70 align-top">
                    <td className="px-4 py-3 font-semibold text-navy">
                      {zh ? z(d.deptZh) : d.deptEn}
                    </td>
                    <td className="px-4 py-3 text-navy-2">
                      {zh ? z(d.ownsZh) : d.ownsEn}
                    </td>
                    <td className="px-4 py-3 text-navy-2">
                      {zh ? z(d.needsFromUsZh) : d.needsFromUsEn}
                    </td>
                    <td className="px-4 py-3 text-mist">
                      {zh ? z(d.blocksZh) : d.blocksEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <p className="px-1 text-center text-xs text-mist">{t("roadmap.footnote")}</p>
    </div>
  );
}
