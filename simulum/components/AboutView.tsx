"use client";

import Image from "next/image";
import {
  FOUNDING_AFFILIATIONS,
  membersFor,
  type Affiliation,
} from "@/lib/data/affiliations";
import { useI18n } from "@/lib/i18n/context";

function AffiliationBlock({ org }: { org: Affiliation }) {
  const { t } = useI18n();
  const members = membersFor(org.id);

  return (
    <li className="border border-line bg-panel/30">
      <a
        href={org.homeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-3 border-b border-line px-4 py-5 transition hover:bg-panel/50 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
      >
        <div
          className={`flex shrink-0 items-center justify-center rounded-sm bg-[#f7f5f0] px-3 py-2 ${
            org.id === "smu"
              ? "h-16 w-full max-w-[16rem] sm:h-[3.75rem] sm:w-56"
              : "h-16 w-full max-w-[11rem] sm:h-14 sm:w-40"
          }`}
        >
          <Image
            src={org.logoSrc}
            alt={`${org.name} logo`}
            width={org.logoWidth}
            height={org.logoHeight}
            className="h-8 w-auto max-w-full object-contain"
            unoptimized={org.logoSrc.endsWith(".svg") || org.id === "smu"}
          />
        </div>
        <div className="min-w-0 text-center sm:text-left">
          <p className="font-display text-lg font-semibold text-ink">{org.name}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mist">
            {org.shortName} · {org.location}
          </p>
        </div>
      </a>

      <ul className="grid gap-0 sm:grid-cols-3">
        {members.map((member, index) => (
          <li
            key={member.id}
            className={`flex gap-3 px-4 py-4 sm:px-5 ${
              index < members.length - 1 ? "border-b border-line sm:border-b-0 sm:border-r" : ""
            }`}
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-line bg-panel sm:h-[4.5rem] sm:w-[4.5rem]">
              <Image
                src={member.avatarSrc}
                alt=""
                width={96}
                height={96}
                className="h-full w-full object-cover"
              />
              <span
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(92,225,195,0.08)_1px,transparent_1px)] bg-[length:100%_3px] mix-blend-screen"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-signal/40"
                aria-hidden
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-medium text-ink">
                {member.name}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                {member.role}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                {member.focus}
              </p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
                {t("about.simulatedBadge")}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </li>
  );
}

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

        <div className="mt-8">
          <p className="hud-label">{t("about.team")}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {t("about.teamBlurb")}
          </p>
        </div>

        <ul className="mt-8 space-y-6">
          {FOUNDING_AFFILIATIONS.map((org) => (
            <AffiliationBlock key={org.id} org={org} />
          ))}
        </ul>

        <p className="mt-8 max-w-2xl text-xs leading-relaxed text-mist sm:text-sm">
          {t("about.disclaimer")}
        </p>
      </div>
    </section>
  );
}
