"use client";

import { useI18n } from "@/lib/i18n/context";

export function TermsView() {
  const { t } = useI18n();

  const sections = [
    { title: t("terms.s1"), body: t("terms.s1Body") },
    { title: t("terms.s2"), body: t("terms.s2Body") },
    { title: t("terms.s3"), body: t("terms.s3Body") },
    { title: t("terms.s4"), body: t("terms.s4Body") },
  ] as const;

  return (
    <section className="pt-2 sm:pt-8">
      <p className="hud-label">{t("terms.kicker")}</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
        {t("terms.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {t("terms.intro")}
      </p>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
        {t("terms.updated")}
      </p>

      <ol className="mt-8 max-w-2xl space-y-7 sm:mt-10">
        {sections.map((section, index) => (
          <li key={section.title} className="border-t border-line pt-5">
            <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">
              <span className="mr-2 font-mono text-xs text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
              {section.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
