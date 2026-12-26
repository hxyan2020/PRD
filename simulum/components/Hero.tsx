"use client";

import Link from "next/link";
import { EvidenceCounter } from "@/components/EvidenceCounter";
import { GalaxyTravelBackdrop } from "@/components/GalaxyTravelBackdrop";
import { HeroLogo } from "@/components/HeroLogo";
import { TypeText } from "@/components/TypeText";
import { useI18n } from "@/lib/i18n/context";

function formatScanTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale, {
    timeZone: "Asia/Singapore",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function Hero({
  uniqueEvidence,
  languageCount,
  lastScanAt,
  nextScanAt,
  lastSourcesScanned,
  lastCredibleCited,
}: {
  uniqueEvidence: number;
  languageCount: number;
  lastScanAt: string | null;
  nextScanAt: string;
  lastSourcesScanned: number;
  lastCredibleCited: number;
}) {
  const { t, locale } = useI18n();
  const lastScanLabel = lastScanAt ? formatScanTime(lastScanAt, locale) : null;
  const nextScanLabel = formatScanTime(nextScanAt, locale);
  const brandName = t("brand.name");
  const brandTag = t("brand.tag");
  const titleCharMs = 46;
  const tagDelayMs = Array.from(brandName).length * titleCharMs + 260;

  return (
    <section className="relative z-[1] flex min-h-[min(88dvh,860px)] flex-col justify-center pb-12 pt-4 sm:min-h-[90vh] sm:pb-20 sm:pt-10">
      <GalaxyTravelBackdrop />

      <p className="animate-rise relative z-[1] hud-label animate-flicker">
        {t("hero.kicker")}
      </p>

      <div className="relative z-[1] mt-5 flex items-start gap-3 sm:mt-6 sm:gap-5">
        <HeroLogo className="mt-1 h-14 w-14 sm:mt-2 sm:h-20 sm:w-20 md:h-24 md:w-24" />
        <div className="min-w-0">
          <h1 className="max-w-[14ch] font-display text-[clamp(2.2rem,9.5vw,5rem)] font-semibold leading-[0.95] tracking-[0.01em] text-ink drop-shadow-[0_2px_18px_rgba(7,10,14,0.85)] sm:max-w-none">
            <TypeText text={brandName} as="span" charMs={titleCharMs} />
          </h1>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-signal sm:mt-3 sm:text-xs">
            <TypeText
              text={brandTag}
              as="span"
              delayMs={tagDelayMs}
              charMs={40}
            />
          </p>
        </div>
      </div>

      <p className="animate-rise relative z-[1] mt-5 max-w-md text-[0.95rem] leading-relaxed text-ink-soft drop-shadow-[0_1px_12px_rgba(7,10,14,0.9)] sm:mt-6 sm:max-w-lg sm:text-lg [animation-delay:130ms]">
        {t("hero.blurb")}
      </p>

      <div className="animate-rise relative z-[1] mt-8 w-full max-w-sm sm:mt-10 sm:max-w-none [animation-delay:200ms]">
        <Link
          href="/evidence"
          className="group touch-target mech-frame relative flex w-full items-center justify-center gap-3 bg-panel/90 px-7 py-4 text-sm font-medium tracking-[0.12em] text-ink shadow-hud transition hover:border-signal hover:text-signal-bright sm:inline-flex sm:w-auto sm:justify-start"
        >
          <span className="font-display uppercase">{t("hero.jump")}</span>
          <span
            aria-hidden
            className="font-mono text-signal transition group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>

      {/* Instrument readout — below CTA, still in composition */}
      <div className="animate-rise relative z-[1] mt-12 max-w-xl sm:mt-16 [animation-delay:280ms]">
        <div className="mech-rule mb-5" />
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div>
            <p className="hud-label">{t("hero.counting")}</p>
            <EvidenceCounter value={uniqueEvidence} />
          </div>
          <div className="space-y-1.5 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
            <p>
              <span className="text-ember">{languageCount}</span> {t("hero.languages")}
            </p>
            {lastScanLabel ? (
              <div className="max-w-[20rem] space-y-0.5 normal-case tracking-normal text-mist/90">
                <p>
                  {t("hero.lastScan")} {lastScanLabel}
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-mist">
                  <span className="text-signal tabular-nums">{lastSourcesScanned}</span>{" "}
                  {t("hero.sourcesScanned")}
                  <span className="mx-1.5 text-line" aria-hidden>
                    ·
                  </span>
                  <span className="text-ember tabular-nums">{lastCredibleCited}</span>{" "}
                  {t("hero.credibleCited")}
                </p>
              </div>
            ) : null}
            <p className="max-w-[20rem] normal-case tracking-normal text-mist/90">
              {t("hero.nextScan")} {nextScanLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
