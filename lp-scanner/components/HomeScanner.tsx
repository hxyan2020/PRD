"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LpLogo } from "@/components/LpLogo";
import { QualityResearchRunner } from "@/components/QualityResearchRunner";
import { RegionFlags } from "@/components/RegionFlags";
import { SortableResults } from "@/components/SortableResults";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import { labelCategory, labelHours } from "@/lib/i18n/lp-display";
import { dateLocale } from "@/lib/i18n/locale";
import {
  EMPTY_LP_FILTERS,
  EMPTY_PRODUCT_FILTERS,
  lpFiltersActive,
  productFiltersActive,
  SCAN_REGION_OPTIONS,
  toQueryParams,
  type LpScanFilters,
  type ProductScanFilters,
} from "@/lib/scan-filters";
import type { AssetClass, LpResearchResult, RankedLp } from "@/lib/types";

type QualityTarget =
  | { mode: "product"; query: string }
  | { mode: "lp"; query: string; lpId?: string; product?: string };

type LpDetailResult = LpResearchResult & {
  mode?: "detail";
  filtersApplied?: boolean;
};

type LpListResult = {
  mode: "list";
  query: string;
  rankings: RankedLp[];
  researchedAt: string;
  message?: string;
  filtersApplied?: boolean;
};

const ASSET_OPTIONS: AssetClass[] = [
  "fx",
  "metals",
  "indices",
  "commodities",
  "energies",
  "equities",
  "crypto",
  "etf",
  "bonds",
];

const HOURS_OPTIONS = ["24/5", "24/7", "mixed", "market-hours"] as const;
const CATEGORY_OPTIONS = ["traditional", "crypto", "hybrid", "technology"] as const;

const selectClass =
  "touch-target w-full rounded-md border border-line bg-white px-3 py-2 text-base text-navy outline-none transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] sm:text-sm";

export function HomeScanner() {
  const { t, locale } = useI18n();
  const [mode, setMode] = useState<"product" | "lp">("product");
  const [query, setQuery] = useState("XAUUSD");
  const [productFilters, setProductFilters] = useState<ProductScanFilters>(EMPTY_PRODUCT_FILTERS);
  const [lpFilters, setLpFilters] = useState<LpScanFilters>(EMPTY_LP_FILTERS);
  const [busy, setBusy] = useState(false);
  const [productResult, setProductResult] = useState<{
    product: string;
    assetClass: string;
    rankings: RankedLp[];
    researchedAt: string;
    productQuoteFilterApplied?: boolean;
    filtersApplied?: boolean;
  } | null>(null);
  const [lpDetail, setLpDetail] = useState<LpDetailResult | null>(null);
  const [lpList, setLpList] = useState<LpListResult | null>(null);
  const [added, setAdded] = useState(false);
  const [quality, setQuality] = useState<QualityTarget | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const localeBoot = useRef(locale);

  const filtersOn =
    mode === "product" ? productFiltersActive(productFilters) : lpFiltersActive(lpFilters);

  useEffect(() => {
    if (filtersOn) setFiltersOpen(true);
  }, [filtersOn]);

  async function scan(opts?: { quiet?: boolean }) {
    const q = query.trim();
    if (busy) return;
    if (mode === "product" && !q) return;
    if (mode === "lp" && !q && !lpFiltersActive(lpFilters)) return;

    setBusy(true);
    if (!opts?.quiet) {
      setAdded(false);
      setQuality(null);
    }
    try {
      if (mode === "product") {
        const params = new URLSearchParams({ q, locale, ...toQueryParams(productFilters) });
        const res = await fetch(`/api/scan/product?${params}`);
        const data = await res.json();
        setProductResult(data);
        setLpDetail(null);
        setLpList(null);
      } else {
        const params = new URLSearchParams({ locale, ...toQueryParams(lpFilters) });
        if (q) params.set("q", q);
        const res = await fetch(`/api/scan/lp?${params}`);
        const data = await res.json();
        setProductResult(null);
        if (data.mode === "list") {
          setLpList(data as LpListResult);
          setLpDetail(null);
        } else {
          setLpDetail(data as LpDetailResult);
          setLpList(null);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  // Re-fetch when language changes so API copy matches the UI.
  useEffect(() => {
    if (localeBoot.current === locale) return;
    localeBoot.current = locale;
    if (!productResult && !lpDetail && !lpList) return;
    void scan({ quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when locale flips
  }, [locale]);

  async function addToRepo() {
    if (!lpDetail) return;
    const payload = lpDetail.matched
      ? { ...lpDetail.matched, usedByVantage: false }
      : {
          name: lpDetail.query,
          products: lpDetail.recommendedProducts,
          bestFor: lpDetail.goodFor,
          notes: lpDetail.summary,
          kbBodyEn: lpDetail.summary + "\n" + lpDetail.liveFindings.join("\n"),
          kbBodyZh: lpDetail.summary + "\n" + lpDetail.liveFindings.join("\n"),
          category: /btc|eth|crypto|okx|binance|bybit|gate|bitget|kraken/i.test(lpDetail.query)
            ? "crypto"
            : "traditional",
          hours: /btc|eth|crypto|okx|binance|bybit|gate|bitget|kraken/i.test(lpDetail.query)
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

  function clearFilters() {
    setProductFilters(EMPTY_PRODUCT_FILTERS);
    setLpFilters(EMPTY_LP_FILTERS);
  }

  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden px-3.5 py-6 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden">
          <div className="h-full w-1/3 bg-teal animate-scan" />
        </div>
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-teal animate-accent-pulse">
          {t("brand.name")}
        </p>
        <h1 className="max-w-3xl font-display text-[1.45rem] leading-[1.15] text-navy min-[380px]:text-[1.7rem] sm:text-5xl sm:leading-[1.12]">
          {t("home.hero")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist sm:mt-3 sm:text-base">
          {t("home.sub")}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap">
          <button
            type="button"
            className={`touch-target rounded-md px-3 text-sm ${mode === "product" ? "bg-navy text-foam" : "bg-slate/60 text-navy-2"}`}
            onClick={() => {
              setMode("product");
              setQuery("XAUUSD");
              setQuality(null);
              setLpDetail(null);
              setLpList(null);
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
              setProductResult(null);
            }}
          >
            {t("home.tab.lp")}
          </button>
        </div>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void scan();
          }}
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="w-full flex-1 rounded-md border border-line bg-white px-4 py-3 text-base outline-none ring-0 transition focus:border-teal focus:shadow-[0_0_0_3px_rgba(29,78,216,0.15)]"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === "product" ? t("home.product.placeholder") : t("home.lp.placeholder")
              }
              enterKeyHint="search"
            />
            <button
              type="submit"
              disabled={
                busy ||
                (mode === "product" ? !query.trim() : !query.trim() && !lpFiltersActive(lpFilters))
              }
              className="touch-target w-full rounded-md bg-teal px-6 font-semibold tracking-wide text-white transition hover:bg-navy disabled:opacity-60 sm:w-auto"
            >
              {busy ? t("home.scanning") : t("home.scan")}
            </button>
          </div>

          <div className="rounded-md border border-line/80 bg-slate/30 px-3 py-3 sm:px-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className="flex min-w-0 flex-1 items-start gap-2 text-left sm:pointer-events-none sm:cursor-default"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((o) => !o)}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal">
                    {t("home.filters")}
                    {filtersOn ? (
                      <span className="font-medium normal-case tracking-normal text-navy-2">
                        · {t("home.filter.applied")}
                      </span>
                    ) : null}
                    <svg
                      className={`mt-0.5 h-4 w-4 shrink-0 text-mist transition sm:hidden ${filtersOpen ? "rotate-180" : ""}`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <span className="mt-0.5 block text-xs text-mist">
                    {mode === "lp" ? t("home.lp.filtersOnlyHint") : t("home.filters.hint")}
                  </span>
                </span>
              </button>
              {filtersOn && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="touch-target shrink-0 rounded-md border border-teal/30 bg-white px-3 text-xs font-medium text-teal hover:border-teal"
                >
                  {t("home.filter.clear")}
                </button>
              )}
            </div>

            <div className={`${filtersOpen ? "block" : "hidden"} sm:block`}>
            {mode === "product" ? (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FilterField label={t("home.filter.assetClass")}>
                  <select
                    className={selectClass}
                    value={productFilters.assetClass}
                    onChange={(e) =>
                      setProductFilters((f) => ({
                        ...f,
                        assetClass: e.target.value as ProductScanFilters["assetClass"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {ASSET_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {t(`label.asset.${a}` as MessageKey)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.region")}>
                  <select
                    className={selectClass}
                    value={productFilters.region}
                    onChange={(e) =>
                      setProductFilters((f) => ({
                        ...f,
                        region: e.target.value as ProductScanFilters["region"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {SCAN_REGION_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {t(`label.region.${r}` as MessageKey)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.hours")}>
                  <select
                    className={selectClass}
                    value={productFilters.hours}
                    onChange={(e) =>
                      setProductFilters((f) => ({
                        ...f,
                        hours: e.target.value as ProductScanFilters["hours"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {HOURS_OPTIONS.map((h) => (
                      <option key={h} value={h}>
                        {labelHours(locale, h)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.paid")}>
                  <select
                    className={selectClass}
                    value={productFilters.paid}
                    onChange={(e) =>
                      setProductFilters((f) => ({
                        ...f,
                        paid: e.target.value as ProductScanFilters["paid"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    <option value="public">{t("home.filter.paid.public")}</option>
                    <option value="paid">{t("home.filter.paid.paid")}</option>
                  </select>
                </FilterField>
              </div>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <FilterField label={t("home.filter.category")}>
                  <select
                    className={selectClass}
                    value={lpFilters.category}
                    onChange={(e) =>
                      setLpFilters((f) => ({
                        ...f,
                        category: e.target.value as LpScanFilters["category"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {labelCategory(locale, c)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.region")}>
                  <select
                    className={selectClass}
                    value={lpFilters.region}
                    onChange={(e) =>
                      setLpFilters((f) => ({
                        ...f,
                        region: e.target.value as LpScanFilters["region"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {SCAN_REGION_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {t(`label.region.${r}` as MessageKey)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.hours")}>
                  <select
                    className={selectClass}
                    value={lpFilters.hours}
                    onChange={(e) =>
                      setLpFilters((f) => ({
                        ...f,
                        hours: e.target.value as LpScanFilters["hours"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    {HOURS_OPTIONS.map((h) => (
                      <option key={h} value={h}>
                        {labelHours(locale, h)}
                      </option>
                    ))}
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.vantage")}>
                  <select
                    className={selectClass}
                    value={lpFilters.vantage}
                    onChange={(e) =>
                      setLpFilters((f) => ({
                        ...f,
                        vantage: e.target.value as LpScanFilters["vantage"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    <option value="yes">{t("yes")}</option>
                    <option value="no">{t("no")}</option>
                  </select>
                </FilterField>
                <FilterField label={t("home.filter.paid")}>
                  <select
                    className={selectClass}
                    value={lpFilters.paid}
                    onChange={(e) =>
                      setLpFilters((f) => ({
                        ...f,
                        paid: e.target.value as LpScanFilters["paid"],
                      }))
                    }
                  >
                    <option value="">{t("home.filters.any")}</option>
                    <option value="public">{t("home.filter.paid.public")}</option>
                    <option value="paid">{t("home.filter.paid.paid")}</option>
                  </select>
                </FilterField>
              </div>
            )}
            </div>
          </div>
        </form>
      </section>

      {!productResult && !lpDetail && !lpList && (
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

      {lpList && (
        <SortableResults
          rankings={lpList.rankings}
          researchedAt={lpList.researchedAt}
          onRunLpQuality={(lpId, name) => setQuality({ mode: "lp", query: name, lpId })}
        />
      )}

      {lpList && lpList.rankings.length === 0 && (
        <p className="text-center text-sm text-mist">
          {lpList.message ?? t("home.lp.listEmpty")}
        </p>
      )}

      {lpDetail && (
        <section className="panel animate-rise px-5 py-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                {lpDetail.matched && <LpLogo lp={lpDetail.matched} size="lg" />}
                <div>
                  <p className="text-xs uppercase tracking-wide text-teal">
                    {lpDetail.isNew ? t("research.new") : lpDetail.matched?.name}
                  </p>
                  <h2 className="break-words font-display text-2xl text-navy sm:text-3xl">
                    {lpDetail.query}
                  </h2>
                </div>
              </div>
              {lpDetail.matched && (
                <RegionFlags
                  className="mt-2"
                  slug={lpDetail.matched.slug}
                  optimalRegions={lpDetail.matched.optimalRegions}
                  showLabel
                  size="sm"
                />
              )}
              <p className="mt-2 max-w-3xl text-sm text-navy-2">{lpDetail.summary}</p>
              <p className="mt-2 text-xs text-mist">
                {t("home.liveAt")}{" "}
                {new Date(lpDetail.researchedAt).toLocaleString(dateLocale(locale), {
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
                    query: lpDetail.query,
                    lpId: lpDetail.matched?.id,
                    product: lpDetail.recommendedProducts[0],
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
            <List title={t("research.goodFor")} items={lpDetail.goodFor} />
            <List title={t("research.products")} items={lpDetail.recommendedProducts} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("research.competitors")}
              </p>
              <ul className="mt-2 space-y-2 text-sm">
                {lpDetail.competitorComparison.map((c) => (
                  <li key={c.name} className="rounded-lg bg-slate/40 px-3 py-2">
                    <span className="font-semibold">{c.name}</span> · {c.relation}
                    <div className="text-mist">{c.edge}</div>
                  </li>
                ))}
              </ul>
            </div>
            <List title={t("research.findings")} items={lpDetail.liveFindings} />
          </div>
          {lpDetail.sources.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal">
                {t("research.sources")}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {lpDetail.sources.map((s) => (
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

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-mist">
        {label}
      </span>
      {children}
    </label>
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
