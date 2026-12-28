import Link from "next/link";
import { cookies } from "next/headers";
import { isLocale } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/messages";
import type { LocaleCode } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Branded recovery page — never the stock white Next.js 404 shell.
 * Always offers a way back into the catalogue.
 */
export default async function NotFound() {
  const jar = await cookies();
  const raw = jar.get("simulum-locale")?.value;
  const locale: LocaleCode = raw && isLocale(raw) ? raw : "en";

  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-2 py-16 text-center sm:py-24">
      <p className="hud-label animate-flicker">{t(locale, "notFound.kicker")}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        {t(locale, "notFound.title")}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
        {t(locale, "notFound.blurb")}
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="touch-target mech-frame inline-flex items-center justify-center bg-signal-soft px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-signal"
        >
          {t(locale, "notFound.home")}
        </Link>
        <Link
          href="/evidence"
          className="touch-target inline-flex items-center justify-center border border-line bg-panel px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-signal hover:text-signal"
        >
          {t(locale, "notFound.catalogue")}
        </Link>
        <Link
          href="/sources"
          className="touch-target inline-flex items-center justify-center border border-line bg-panel px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-signal hover:text-signal"
        >
          {t(locale, "nav.sources")}
        </Link>
      </div>
    </section>
  );
}
