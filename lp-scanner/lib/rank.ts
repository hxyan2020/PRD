import { buildLpProductQuoteApi } from "@/lib/product-quote-apis";
import { resolveProduct } from "@/lib/products";
import type { Locale, LpRecord, RankedLp } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";
import { labelCost, labelHours, labelHoursWithClosed, localizedLpLists } from "@/lib/i18n/lp-display";
import { describeLpHours } from "@/lib/lp-hours";

function offersProduct(lp: LpRecord, symbol: string, assetClass: string): boolean {
  const s = symbol.toUpperCase();
  if (lp.products.some((p) => p.toUpperCase().replace(/[\/\s-_]/g, "") === s.replace(/[\/\s-_]/g, ""))) {
    return true;
  }
  if (lp.assetClasses.includes(assetClass as LpRecord["assetClasses"][number])) return true;
  if (assetClass === "metals" && lp.scoreHints.gold >= 70) return true;
  if (assetClass === "crypto" && lp.category === "crypto") return true;
  if (assetClass === "energies" && lp.scoreHints.oil >= 70) return true;
  return false;
}

function hoursFit(lp: LpRecord, session: string): number {
  if (session === "24/7") return lp.hours === "24/7" || lp.hours === "mixed" ? 12 : -25;
  if (session === "24/5") return lp.hours === "24/5" || lp.hours === "mixed" ? 8 : lp.hours === "24/7" ? -5 : 0;
  return 4;
}

function assetClassLabel(locale: Locale, assetClass: string): string {
  const cn: Record<string, string> = {
    fx: "外汇",
    metals: "贵金属",
    indices: "指数",
    energies: "能源",
    energy: "能源",
    crypto: "加密",
    commodities: "商品",
    equities: "股票",
    etf: "ETF",
    bonds: "债券",
  };
  const tw: Record<string, string> = {
    fx: "外匯",
    metals: "貴金屬",
    indices: "指數",
    energies: "能源",
    energy: "能源",
    crypto: "加密",
    commodities: "商品",
    equities: "股票",
    etf: "ETF",
    bonds: "債券",
  };
  if (locale === "zh-TW") return tw[assetClass] ?? assetClass;
  if (locale === "zh-CN") return cn[assetClass] ?? assetClass;
  return assetClass;
}

type ProductCtx = {
  symbol: string;
  assetClass: string;
  session: string;
  scoreKey: keyof LpRecord["scoreHints"];
};

function productCtx(productQuery: string): ProductCtx {
  const profile = resolveProduct(productQuery);
  return {
    symbol: profile?.symbol ?? productQuery.toUpperCase(),
    assetClass: profile?.assetClass ?? "commodities",
    session: profile?.session ?? "mixed",
    scoreKey: profile?.scoreKey ?? "fxMajors",
  };
}

/** Build localized ranking reasons / live notes for the current UI locale. */
export function rankExplanations(
  lp: LpRecord,
  productQuery: string,
  locale: Locale,
): { reasons: string[]; liveNotes: string[]; offers: boolean } {
  const { symbol, assetClass, session, scoreKey } = productCtx(productQuery);
  const offers = offersProduct(lp, symbol, assetClass);
  const hint = lp.scoreHints[scoreKey] ?? 50;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const lists = localizedLpLists(lp, locale);
  const costLabel = labelCost(locale, lp.costTier);
  const hoursLabel = labelHours(locale, lp.hours);
  const hoursClosed = labelHoursWithClosed(locale, lp);
  const hoursSchedule = describeLpHours(lp, locale);
  const sessionLabel = labelHours(
    locale,
    (session === "24/7" || session === "24/5" || session === "mixed" || session === "market-hours"
      ? session
      : "mixed") as LpRecord["hours"],
  );
  const assetLabel = assetClassLabel(locale, assetClass);
  const productApi = buildLpProductQuoteApi(lp, symbol, assetClass as LpRecord["assetClasses"][number]);

  const reasons: string[] = [];
  const liveNotes: string[] = [];

  reasons.push(
    tw
      ? `識別資產類型：${assetLabel}（${symbol}）`
      : zh
        ? `识别资产类型：${assetLabel}（${symbol}）`
        : `Asset type: ${assetClass} (${symbol})`,
  );

  reasons.push(
    tw
      ? `知識庫對該品種相關能力評分 ${hint}/100`
      : zh
        ? `知识库对该品种相关能力评分 ${hint}/100`
        : `KB capability score for this product family: ${hint}/100`,
  );

  if (offers) {
    reasons.push(
      tw
        ? `倉庫明確覆蓋 ${symbol} 或同類資產（${assetLabel}）`
        : zh
          ? `仓库明确覆盖 ${symbol} 或同类资产（${assetLabel}）`
          : `Repository coverage includes ${symbol} or asset class ${assetClass}`,
    );
  } else {
    reasons.push(
      tw
        ? `倉庫未顯示可靠的 ${symbol} 報價覆蓋`
        : zh
          ? `仓库未显示可靠的 ${symbol} 报价覆盖`
          : `No reliable ${symbol} coverage flagged in repository`,
    );
  }

  if (productApi) {
    reasons.push(
      tw
        ? `本商品公開報價 API 可用：${productApi.venueSymbol}`
        : zh
          ? `本商品公开报价 API 可用：${productApi.venueSymbol}`
          : `Product-specific public quote API available (${productApi.venueSymbol})`,
    );
    liveNotes.push(
      tw
        ? `報價 URL：${productApi.url}`
        : zh
          ? `报价 URL：${productApi.url}`
          : `Quote URL: ${productApi.url}`,
    );
  } else {
    liveNotes.push(
      tw
        ? `無本商品公開報價 API（僅有官網/商務文檔不夠）— 需 FIX/Demo 或付費源`
        : zh
          ? `无本商品公开报价 API（仅有官网/商务文档不够）— 需 FIX/Demo 或付费源`
          : `No product-specific public quote API (homepage/docs alone do not count) — needs FIX/Demo or paid feed`,
    );
  }

  reasons.push(
    tw
      ? `定價品質評級 ${lp.pricingQuality}/5`
      : zh
        ? `定价质量评级 ${lp.pricingQuality}/5`
        : `Pricing quality rated ${lp.pricingQuality}/5`,
  );

  reasons.push(
    tw ? `成本檔位：${costLabel}` : zh ? `成本档位：${costLabel}` : `Cost tier: ${costLabel}`,
  );

  reasons.push(
    tw
      ? `開市 ${hoursLabel} · 休市 ${hoursClosed.closed}（品種需求 ${sessionLabel}）`
      : zh
        ? `开市 ${hoursLabel} · 休市 ${hoursClosed.closed}（品种需求 ${sessionLabel}）`
        : `Open ${hoursLabel} · closed ${hoursClosed.closed} (product needs ${sessionLabel})`,
  );
  liveNotes.push(
    tw
      ? `休市說明：${hoursSchedule.closedDetail}`
      : zh
        ? `休市说明：${hoursSchedule.closedDetail}`
        : `Closed-session note: ${hoursSchedule.closedDetail}`,
  );

  if (lp.usedByVantage) {
    reasons.push(
      tw
        ? "已標記為 Vantage 在用 LP，整合與信用風險已知"
        : zh
          ? "已标记为 Vantage 在用 LP，集成与信用风险已知"
          : "Marked as currently used by Vantage — known integration/credit path",
    );
  } else {
    liveNotes.push(
      tw
        ? "尚未被 Vantage 標記使用 — 可作為擴展候選"
        : zh
          ? "尚未被 Vantage 标记使用 — 可作为扩展候选"
          : "Not yet marked as used by Vantage — expansion candidate",
    );
  }

  if (assetClass === "crypto" && lp.category === "crypto") {
    liveNotes.push(
      tw
        ? "即時研究：加密對沖應優先交易所原生深度，而非傳統 CFD 簿記"
        : zh
          ? "实时研究：加密对冲应优先交易所原生深度，而非传统 CFD 簿记"
          : "Live research note: prefer exchange-native depth for crypto hedges over traditional CFD books",
    );
  }
  if (symbol === "XAUUSD" && (lp.slug === "isprime" || lp.slug === "finalto")) {
    liveNotes.push(
      tw
        ? "即時研究：機構披露中 Finalto/iSPrime 常居貴金屬/外匯執行前列"
        : zh
          ? "实时研究：机构披露中 Finalto/iSPrime 常居贵金属/外汇执行前列"
          : "Live research note: Finalto/iSPrime frequently top metals/FX venue shares in institutional disclosures",
    );
  }
  if (lp.slug === "cfh" && symbol) {
    liveNotes.push(
      tw
        ? "注意：CFH 與 Finalto 品牌演進重疊，避免重複計算容量"
        : zh
          ? "注意：CFH 与 Finalto 品牌演进重叠，避免重复计算容量"
          : "Note: CFH overlaps Finalto brand evolution — avoid double-counting capacity",
    );
  }

  const best = lists.bestFor.slice(0, 3);
  if (best.length) {
    liveNotes.push(
      tw
        ? `最佳場景：${best.join("、")}`
        : zh
          ? `最佳场景：${best.join("、")}`
          : `Best-fit use cases: ${best.join(", ")}`,
    );
  }

  return { reasons, liveNotes, offers };
}

export function rankLpsForProduct(
  lps: LpRecord[],
  productQuery: string,
  locale: Locale = "en",
): {
  product: string;
  assetClass: string;
  rankings: RankedLp[];
  researchedAt: string;
  /** True when results were restricted to LPs with a product-specific public quote API. */
  productQuoteFilterApplied: boolean;
} {
  const ctx = productCtx(productQuery);
  const { symbol, assetClass, session, scoreKey } = ctx;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";

  const quoteBySlug = new Map(
    lps
      .map((lp) => {
        const q = buildLpProductQuoteApi(lp, symbol, assetClass as LpRecord["assetClasses"][number]);
        return q ? ([lp.slug, q] as const) : null;
      })
      .filter((x): x is readonly [string, NonNullable<typeof x>[1]] => !!x),
  );

  // When enough venues expose a product-specific public quote URL, keep only those LPs.
  const productQuoteFilterApplied = quoteBySlug.size >= 2;

  let scored = lps
    .map((lp) => {
      const { reasons, liveNotes, offers } = rankExplanations(lp, productQuery, locale);
      let score = 0;

      const hint = lp.scoreHints[scoreKey] ?? 50;
      score += hint * 0.7;

      if (offers) score += 18;
      else score -= 40;

      score += lp.pricingQuality * 4;

      const costBoost = { low: 8, medium: 4, high: 0, negotiated: 5 }[lp.costTier];
      score += costBoost;

      score += hoursFit(lp, session);

      if (lp.usedByVantage) score += 10;

      if (lp.latencyProfile === "ultra-low") score += 6;
      else if (lp.latencyProfile === "low") score += 3;

      const productApi = quoteBySlug.get(lp.slug);
      if (productApi) score += 20;
      else if (productQuoteFilterApplied) score -= 50;

      return { lp, score, offers, reasons, liveNotes, productApi };
    })
    .filter((row) => row.offers || row.score > 35)
    .sort((a, b) => b.score - a.score);

  if (productQuoteFilterApplied) {
    scored = scored.filter((row) => !!row.productApi);
  }

  if (!scored.length) {
    // Fallback: never return an empty table — show coverage peers without claiming product API.
    scored = lps
      .map((lp) => {
        const { reasons, liveNotes, offers } = rankExplanations(lp, productQuery, locale);
        const hint = lp.scoreHints[scoreKey] ?? 50;
        return {
          lp,
          score: hint * 0.5 + (offers ? 10 : 0),
          offers,
          reasons,
          liveNotes: [
            ...(tw
              ? ["尚無足夠場所提供本商品公開報價 API；以下為覆蓋候選（需 FIX/商務）。"]
              : zh
                ? ["尚无足够场所提供本商品公开报价 API；以下为覆盖候选（需 FIX/商务）。"]
                : ["Not enough venues expose a product-specific public quote API; showing coverage candidates (FIX/commercial)."]),
            ...liveNotes,
          ],
          productApi: quoteBySlug.get(lp.slug),
        };
      })
      .filter((row) => row.offers)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }

  const rankings: RankedLp[] = scored.map((row, i) => ({
    lp: row.lp,
    rank: i + 1,
    score: Math.round(row.score * 10) / 10,
    offersProduct: row.offers,
    reasons: row.reasons,
    liveNotes: row.liveNotes,
    productQuoteUrl: row.productApi?.url,
    productQuoteLabel: row.productApi?.label,
    columns: {
      name: row.lp.name,
      usedByVantage: row.lp.usedByVantage,
      category: row.lp.category,
      hours: row.lp.hours,
      costTier: row.lp.costTier,
      pricingQuality: row.lp.pricingQuality,
      regions: row.lp.regions.join(", "),
      latency: row.lp.latencyProfile,
      score: Math.round(row.score * 10) / 10,
    },
  }));

  return {
    product: symbol,
    assetClass,
    rankings,
    researchedAt: new Date().toISOString(),
    productQuoteFilterApplied,
  };
}
