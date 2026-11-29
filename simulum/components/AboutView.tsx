"use client";

import Image from "next/image";
import { FOUNDING_AFFILIATIONS } from "@/lib/data/affiliations";
import { useI18n } from "@/lib/i18n/context";

export function AboutView() {
  const { t } = useI18n();

  return (
    <section className="pt-2 sm:pt-8">
      <p className="hud-label">{t("about.kicker")}</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
        {t("about.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {t("about.blurb")}
      </p>

      <div className="mt-10 border-t border-line pt-8 sm:mt-12">
        <p className="hud-label">{t("about.founding")}</p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {t("about.foundingBlurb")}
        </p>

        <ul className="mt-8 grid gap-5 sm:grid-cols-3 sm:gap-6">
          {FOUNDING_AFFILIATIONS.map((org) => (
            <li key={org.id}>
              <a
                href={org.homeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col items-center gap-4 rounded-sm border border-line bg-panel/40 px-4 py-6 transition hover:border-signal/40 hover:bg-panel/70"
              >
                <div className="flex h-24 w-full items-center justify-center rounded-sm bg-[#f7f5f0] px-4 py-3">
                  <Image
                    src={org.logoSrc}
                    alt={`${org.name} logo`}
                    width={org.logoWidth}
                    height={org.logoHeight}
                    className={
                      org.id === "smu"
                        ? "h-20 w-auto object-contain"
                        : "h-10 w-auto max-w-full object-contain sm:h-12"
                    }
                    unoptimized={org.logoSrc.endsWith(".svg")}
                  />
                </div>
                <div className="text-center">
                  <p className="font-display text-base font-semibold text-ink group-hover:text-signal">
                    {org.name}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-mist">
                    {org.shortName}
                  </p>
                  <p className="mt-2 text-xs text-ink-soft">{org.location}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-8 max-w-2xl text-xs leading-relaxed text-mist sm:text-sm">
          {t("about.disclaimer")}
        </p>
      </div>
    </section>
  );
}
