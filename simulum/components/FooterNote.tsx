"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";

export function FooterNote() {
  const { t } = useI18n();
  return (
    <footer className="relative z-[1] border-t border-line px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/30 to-transparent" />
      <nav
        className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em]"
        aria-label="Footer"
      >
        <Link
          href="/about"
          className="text-ink-soft transition hover:text-signal"
        >
          {t("footer.about")}
        </Link>
        <span className="text-line" aria-hidden>
          /
        </span>
        <Link
          href="/terms"
          className="text-ink-soft transition hover:text-signal"
        >
          {t("footer.terms")}
        </Link>
      </nav>
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
        {t("footer.note")}
      </p>
    </footer>
  );
}
