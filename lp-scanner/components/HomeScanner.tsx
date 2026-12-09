"use client";

import { useEffect, useRef, useState } from "react";
import { LpLogo } from "@/components/LpLogo";
import { QualityResearchRunner } from "@/components/QualityResearchRunner";
import { RegionFlags } from "@/components/RegionFlags";
import { SortableResults } from "@/components/SortableResults";
import { useI18n } from "@/lib/i18n/context";
import type { LpResearchResult, RankedLp } from "@/lib/types";
import { dateLocale } from "@/lib/i18n/locale";

type QualityTarget =
  | { mode: "product"; query: string }
  | { mode: "lp"; query: string; lpId?: string; product?: string };

export function HomeScanner() {
  const { t, locale } = useI18n();
  const [mode, setMode] = useState<"product" | "lp">("product");
  const [query, setQuery] = useState("XAUUSD");
  const [busy, setBusy] = useState(false);
  const [productResult, setProductResult] = useState<{
    product: string;
    assetClass: string;
    rankings: RankedLp[];
    researchedAt: string;
    productQuoteFilterApplied?: boolean;
  } | null>(null);
  const [lpResult, setLpResult] = useState<LpResearchResult | null>(null);
  const [added, setAdded] = useState(false);
  const [quality, setQuality] = useState<QualityTarget | null>(null);
  const localeBoot = useRef(locale);

  async function scan(opts?: { quiet?: boolean }) {
    const q = query.trim();
    if (!q || busy) return;
    setBusy(true);
    if (!opts?.quiet) {
      setAdded(false);
      setQuality(null);
    }
    try {
      if (mode === "product") {
        const res = await fetch(`/api/scan/product?q=${encodeURIComponent(q)}&locale=${locale}`);
        const data = await res.json();
        setProductResult(data);
        setLpResult(null);
      } else {
        const res = await fetch(`/api/scan/lp?q=${encodeURIComponent(q)}&locale=${locale}`);
        const data = await res.json();
        setLpResult(data);
        setProductResult(null);
      }
    } finally {
      setBusy(false);
    }
  }

  // Re-fetch LP research when language changes so API copy matches the UI.
  // Product rank reasons/notes are also rebuilt client-side from the current locale.
  useEffect(() => {
    if (localeBoot.current === locale) return;
    localeBoot.current = locale;
    if (!productResult && !lpResult) return;
    void scan({ quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when locale flips
  }, [locale]);

  async function addToRepo() {
    if (!lpResult) return;
    const payload = lpResult.matched
      ? { ...lpResult.matched, usedByVantage: false }
      : {
          name: lpResult.query,
          products: lpResult.recommendedProducts,
          bestFor: lpResult.goodFor,
          notes: lpResult.summary,
          kbBodyEn: lpResult.summary + "\n" + lpResult.liveFindings.join("\n"),
          kbBodyZh: lpResult.summary + "\n" + lpResult.liveFindings.join("\n"),
          category: /btc|eth|crypto|okx|binance|bybit|gate|bitget|kraken/i.test(lpResult.query)
            ? "crypto"
            : "traditional",
          hours: /btc|eth|crypto|okx|binance|bybit|gate|bitget|kraken/i.test(lpResult.query)
            ? "24/7"
            : "24/5",
          usedByVantage: false,
        };
    const res = await fetch("/api/lps", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) setAdded(true);
  }

  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden px-4 py-7 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden">
          <div className="h-full w-1/3 bg-teal animate-scan" />
        </div>
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-teal animate-accent-pulse">
          {t("brand.name")}
        </p>
        <h1 className="max-w-3xl font-display text-[1.7rem] leading-[1.12] text-navy sm:text-5xl">
          {t("home.hero")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist sm:text-base">{t("home.sub")}</p>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap">
          <button
            type="button"
            className={`touch-target rounded-md px-3 text-sm ${mode === "product" ? "bg-navy text-foam" : "bg-slate/60 text-navy-2"}`}
            onClick={() => {
              setMode("product");
              setQuery("XAUUSD");
              setQuality(null);
            }}
          >
            {t("home.tab.product")}
          </button>
          <button
            type="button"
            className={`touch-target rounded-md px-3 text-sm ${mode === "lp" ? "bg-navy text-foam" : "bg-slate/60 text-navy-2"}`}
            onClick={() => {
              setMode("lp");
              setQuery("");
              setQuality(null);
            }}
          >
            {t("home.tab.lp")}
          </button>
        </div>

        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void scan();
          }}
        >
          <input
            className="w-full flex-1 rounded-md border border-line bg-white px-4 py-3 text-base outline-none ring-0 transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(29,78,216,0.15)]"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === "product" ? t("home.product.placeholder") : t("home.lp.placeholder")}
            enterKeyHint="search"
          />
          <button
            type="submit"
            disabled={busy}
            className="touch-target w-full rounded-md bg-teal px-6 font-semibold tracking-wide text-white transition hover:bg-navy disabled:opacity-60 sm:w-auto"
          >
            {busy ? t("home.scanning") : t("home.scan")}
          </button>
        </form>
      </section>

      {!productResult && !lpResult && (
        <p className="text-center text-sm text-mist">{t("home.empty")}</p>
      )}

      {productResult && (
        <SortableResults
          rankings={productResult.rankings}
          researchedAt={productResult.researchedAt}
          product={productResult.product}
          assetClass={productResult.assetClass}
          productQuoteFilterApplied={productResult.productQuoteFilterApplied}
          onRunProductQuality={() =>
            setQuality({ mode: "product", query: productResult.product })
          }
          onRunLpQuality={(lpId, name) =>
            setQuality({
              mode: "lp",
              query: name,
              lpId,
              product: productResult.product,
            })
          }
        />
      )}

      {lpResult && (
        <section className="panel animate-rise px-5 py-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                {lpResult.matched && <LpLogo lp={lpResult.matched} size="lg" />}
                <div>
              <p className="text-xs uppercase tracking-wide text-teal">
                {lpResult.isNew ? t("research.new") : lpResult.matched?.name}
              </p>
              <h2 className="font-display text-3xl text-navy">{lpResult.query}</h2>
                </div>
              </div>
              {lpResult.matched && (
                <RegionFlags
                  className="mt-2"
                  slug={lpResult.matched.slug}
                  optimalRegions={lpResult.matched.optimalRegions}
                  showLabel
                  size="sm"
                />
              )}
              <p className="mt-2 max-w-3xl text-sm text-navy-2">{lpResult.summary}</p>
              <p className="mt-2 text-xs text-mist">
                {t("home.liveAt")}{" "}
                {new Date(lpResult.researchedAt).toLocaleString(dateLocale(locale), {
                  timeZone: "Asia/Singapore",
                })}{" "}
                (SGT)
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  setQuality({
                    mode: "lp",
                    query: lpResult.query,
                    lpId: lpResult.matched?.id,
                    product: lpResult.recommendedProducts[0],
                  })
                }
                className="touch-target w-full rounded-lg bg-teal px-4 text-sm font-medium text-white hover:bg-navy sm:w-auto"
              >
                {t("quality.runForLp")}
              </button>
              <button
                type="button"
                onClick={() => void addToRepo()}
                className="touch-target w-full rounded-lg bg-navy px-4 text-sm font-medium text-foam hover:bg-teal sm:w-auto"
              >
                {added ? t("home.added") : t("home.addRepo")}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <List title={t("research.goodFor")} items={lpResult.goodFor} />
            <List title={t("research.products")} items={lpResult.recommendedProducts} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("research.competitors")}
              </p>
              <ul className="mt-2 space-y-2 text-sm">
                {lpResult.competitorComparison.map((c) => (
                  <li key={c.name} className="rounded-lg bg-slate/40 px-3 py-2">
                    <span className="font-semibold">{c.name}</span> · {c.relation}
                    <div className="text-mist">{c.edge}</div>
                  </li>
                ))}
              </ul>
            </div>
            <List title={t("research.findings")} items={lpResult.liveFindings} />
          </div>
          {lpResult.sources.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("research.sources")}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {lpResult.sources.map((s) => (
                  <li key={s.url}>
                    <a className="text-teal underline" href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {quality && (
        <QualityResearchRunner
          key={`${quality.mode}-${quality.query}-${"lpId" in quality ? quality.lpId : ""}-${"product" in quality ? quality.product : ""}`}
          mode={quality.mode}
          query={quality.query}
          lpId={"lpId" in quality ? quality.lpId : undefined}
          product={"product" in quality ? quality.product : undefined}
          autoStart
          onClose={() => setQuality(null)}
        />
      )}
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy-2">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
