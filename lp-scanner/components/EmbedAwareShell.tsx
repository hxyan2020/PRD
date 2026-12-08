"use client";

import { useEffect, useMemo, useState } from "react";
import { AiHoverBot } from "@/components/AiHoverBot";
import { SiteHeader } from "@/components/SiteHeader";
import { useI18n } from "@/lib/i18n/context";
import type { Locale } from "@/lib/types";

function readEmbedFlags() {
  if (typeof window === "undefined") {
    return { embed: false, locale: null as Locale | null };
  }
  const params = new URLSearchParams(window.location.search);
  const localeRaw = params.get("locale");
  const locale: Locale | null =
    localeRaw === "zh-CN" || localeRaw === "en" ? localeRaw : null;
  return {
    embed: params.get("embed") === "1" || params.get("embed") === "true",
    locale,
  };
}

export function EmbedAwareShell({ children }: { children: React.ReactNode }) {
  const { setLocale } = useI18n();
  const [flags, setFlags] = useState(() => readEmbedFlags());

  useEffect(() => {
    const next = readEmbedFlags();
    setFlags(next);
    if (next.locale) setLocale(next.locale);
    if (next.embed) {
      document.documentElement.dataset.embed = "1";
      document.body.classList.add("lp-embed");
    } else {
      delete document.documentElement.dataset.embed;
      document.body.classList.remove("lp-embed");
    }
  }, [setLocale]);

  const mainClass = useMemo(
    () =>
      flags.embed
        ? "mx-auto min-h-[60vh] max-w-6xl px-3 pb-8 pt-3 sm:px-6 sm:py-5"
        : "mx-auto min-h-[70vh] max-w-6xl px-3 pb-28 pt-5 sm:px-6 sm:py-8",
    [flags.embed],
  );

  return (
    <>
      {flags.embed ? null : <SiteHeader />}
      <main className={mainClass}>{children}</main>
      {flags.embed ? null : (
        <footer className="border-t border-line/70 px-3 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-mist sm:px-6">
          LP Scanner · Vantage CFD
        </footer>
      )}
      {flags.embed ? null : <AiHoverBot />}
    </>
  );
}
