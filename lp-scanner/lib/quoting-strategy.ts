import { isZh } from "@/lib/i18n/locale";
import { lookupLpApiConnect, type ApiConnectStatus } from "@/lib/lp-integration";
import { describeLpHours } from "@/lib/lp-hours";
import {
  buildLpProductQuoteApi,
  buildReferenceProductQuoteApis,
  isProductSpecificQuoteUrl,
} from "@/lib/product-quote-apis";
import type { QualityLiveApiBundle } from "@/lib/quality-live-apis";
import type { QualityMetricsScorecard } from "@/lib/quality-metrics-scorecard";
import type { ScoreBand } from "@/lib/quality-research";
import type { AssetClass, Locale, LpRecord } from "@/lib/types";

/** Weighted aggregation | cascade (fail-over) | single LP. */
export type QuotingMode = "aggregation" | "cascade" | "single";

export type QuotingLeg = {
  rank: number;
  name: string;
  slug: string;
  logoUrl?: string;
  weightPct: number;
  role: "primary" | "secondary" | "backup" | "aggregator";
  score: number;
  band: ScoreBand;
  usedByVantage: boolean;
  /** Commercial / product API connectable? (product-specific URL ⇒ yes) */
  apiConnect?: ApiConnectStatus;
  apiProtocols?: string;
  apiDocsUrl?: string;
  /** Product-specific public quote URL for this strategy product. */
  productQuoteUrl?: string;
  productQuoteLabel?: string;
  /** Open session chip (24/5, 24/7, …). */
  hoursOpen?: string;
  /** Explicit closed / holiday window. */
  hoursClosed?: string;
  hoursClosedDetail?: string;
  /** Avg of available proxy quantitative metrics (0–100), if any. */
  metricsScore?: number;
  /** Short breakdown e.g. "cost 84 · depth 99". */
  metricsDetail?: string;
};

/** Reference public quote shown next to config recommendations. */
export type ReferenceQuote = {
  symbol: string;
  mid?: number;
  bid?: number;
  ask?: number;
  spreadBps?: number;
  source: string;
  sourceUrl: string;
  asOf: string;
};

/** Copy-pasteable HTTP URL that returns a quote / mid for desk verification. */
export type QuoteApiPaste = {
  label: string;
  url: string;
  /** Price / summary from this run, shown beside the URL. */
  priceNote?: string;
};

export type QuotingStrategy = {
  mode: QuotingMode;
  modeLabel: string;
  /** Short headline: which LPs + which mode. */
  headline: string;
  rationale: string;
  product: string;
  /** Ordered priority LP names for the final recommendation. */
  priorityLps: string[];
  legs: QuotingLeg[];
  howToApply: string[];
  dataNote: string;
  /** Public reference price attached after the recommendation. */
  referenceQuote?: ReferenceQuote;
  /** Paste-ready API URLs that fetch the quote directly. */
  quoteApis?: QuoteApiPaste[];
};

export type StrategySubject = {
  name: string;
  slug: string;
  logoUrl?: string;
  score: number;
  band: ScoreBand;
  usedByVantage: boolean;
  offersProduct: boolean;
};

function normalizeWeights(scores: number[]): number[] {
  const floored = scores.map((s) => Math.max(s, 1));
  const sum = floored.reduce((a, b) => a + b, 0);
  if (sum <= 0) return scores.map(() => Math.round(100 / Math.max(scores.length, 1)));
  const raw = floored.map((s) => (100 * s) / sum);
  const rounded = raw.map((x) => Math.round(x));
  const drift = 100 - rounded.reduce((a, b) => a + b, 0);
  if (rounded.length) rounded[0]! += drift;
  return rounded;
}

/**
 * Recommend product-level quoting: weighted aggregation, cascade fail-over, or single LP.
 * Uses repository LP capability scores (real LP profile fields), not synthetic fills.
 */
export function buildQuotingStrategy(args: {
  locale: Locale;
  product: string;
  subjects: StrategySubject[];
  lps: LpRecord[];
}): QuotingStrategy {
  const { locale, product, subjects, lps } = args;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const bySlug = new Map(lps.map((l) => [l.slug, l]));

  const eligible = [...subjects]
    .filter((s) => s.offersProduct || s.band !== "red")
    .sort((a, b) => b.score - a.score);

  const pool = (eligible.length ? eligible : [...subjects].sort((a, b) => b.score - a.score)).slice(
    0,
    8,
  );

  const green = pool.filter((s) => s.band === "green");
  const top = pool[0];
  const second = pool[1];
  const third = pool[2];
  const spreadTop2 = top && second ? top.score - second.score : 0;
  const spreadTop3 =
    top && third ? top.score - third.score : top && second ? top.score - second.score : 0;
  const hasTechAgg = pool.some((s) => bySlug.get(s.slug)?.category === "technology");
  const pricingTight =
    pool.slice(0, 4).every((s) => (bySlug.get(s.slug)?.pricingQuality ?? 0) >= 4) &&
    green.length >= 3;

  // Decision tree: single → cascade → aggregation
  let mode: QuotingMode;
  if (
    top &&
    (pool.length === 1 ||
      (top.band === "green" && spreadTop2 >= 18 && green.length <= 1) ||
      (top.band === "green" && spreadTop2 >= 22))
  ) {
    mode = "single";
  } else if (
    (green.length >= 3 && spreadTop3 <= 12) ||
    (hasTechAgg && green.length >= 2 && spreadTop3 <= 15) ||
    (pricingTight && spreadTop3 <= 15 && pool.length >= 3)
  ) {
    mode = "aggregation";
  } else {
    mode = "cascade";
  }

  const modeLabel =
    mode === "aggregation"
      ? tw
        ? "權重聚合（Weighted Aggregation）"
        : zh
          ? "权重聚合（Weighted Aggregation）"
          : "Weighted aggregation"
      : mode === "cascade"
        ? tw
          ? "級聯備援（Cascade / Fail-over）"
          : zh
            ? "级联备援（Cascade / Fail-over）"
            : "Cascade fail-over"
        : tw
          ? "單一 LP（Single）"
          : zh
            ? "单一 LP（Single）"
            : "Single LP";

  const weights = normalizeWeights(pool.map((s) => s.score));
  const cascadeWeights = pool.map((_, i) => (i === 0 ? 70 : i === 1 ? 20 : i === 2 ? 10 : 0));
  const singleWeights = pool.map((_, i) => (i === 0 ? 100 : 0));

  const legs: QuotingLeg[] = pool.map((s, i) => {
    const lp = bySlug.get(s.slug);
    let role: QuotingLeg["role"] = "backup";
    if (mode === "single") {
      role = i === 0 ? "primary" : "backup";
    } else if (lp?.category === "technology") {
      role = "aggregator";
    } else if (i === 0) role = "primary";
    else if (i === 1) role = "secondary";
    else if (i === 2) role = "backup";

    const weightPct =
      mode === "aggregation" ? weights[i]! : mode === "cascade" ? cascadeWeights[i]! : singleWeights[i]!;

    return {
      rank: i + 1,
      name: s.name,
      slug: s.slug,
      logoUrl: s.logoUrl,
      weightPct,
      role,
      score: s.score,
      band: s.band,
      usedByVantage: s.usedByVantage,
    };
  });

  const priorityCount = mode === "single" ? 1 : mode === "cascade" ? Math.min(3, legs.length) : Math.min(5, legs.filter((l) => l.weightPct > 0).length || 3);
  const priorityLps = legs.slice(0, priorityCount).map((l) => l.name);

  const rationale =
    mode === "aggregation"
      ? tw
        ? `${product} 有 ${green.length} 家綠色高適配且分數接近（前三差 ${Math.round(spreadTop3)} 分）${hasTechAgg ? "，並含技術聚合層" : ""}。建議權重聚合：同時取價按權重合成，降低單源拒單/斷流風險。`
        : zh
          ? `${product} 有 ${green.length} 家绿色高适配且分数接近（前三差 ${Math.round(spreadTop3)} 分）${hasTechAgg ? "，并含技术聚合层" : ""}。建议权重聚合：同时取价按权重合成，降低单源拒单/断流风险。`
          : `${product}: ${green.length} green peers with a tight spread (${Math.round(spreadTop3)} pts across top names)${hasTechAgg ? " plus a tech aggregation layer" : ""}. Prefer weighted simultaneous quotes to cut single-venue reject/gap risk.`
      : mode === "cascade"
        ? tw
          ? `${product} 頭部優勢更明顯（與次名差 ${Math.round(spreadTop2)} 分，綠色 ${green.length} 家）。建議級聯備援：主源 → 失敗/超時切次源 → 再備援，避免弱源同時參與污染最優價。`
          : zh
            ? `${product} 头部优势更明显（与次名差 ${Math.round(spreadTop2)} 分，绿色 ${green.length} 家）。建议级联备援：主源 → 失败/超时切次源 → 再备援，避免弱源同时参与污染最优价。`
            : `${product}: clearer leader gap (${Math.round(spreadTop2)} pts vs #2; ${green.length} green). Prefer cascade — primary, then secondary on fail/timeout, then backup — so weaker books do not pollute best price.`
        : tw
          ? `${product} 首選 ${top?.name ?? "—"} 明顯領先（相對次名 ${Math.round(spreadTop2)} 分）。建議先單一 LP 接入主源，完成 PoC/授信後再評估級聯或聚合。`
          : zh
            ? `${product} 首选 ${top?.name ?? "—"} 明显领先（相对次名 ${Math.round(spreadTop2)} 分）。建议先单一 LP 接入主源，完成 PoC/授信后再评估级联或聚合。`
            : `${product}: clear leader ${top?.name ?? "—"} (+${Math.round(spreadTop2)} vs #2). Prefer a single-LP primary connect first; revisit cascade/aggregation after PoC/credit.`;

  const headline = tw
    ? `優先選擇：${priorityLps.join("、")} · 模式：${modeLabel}`
    : zh
      ? `优先选择：${priorityLps.join("、")} · 模式：${modeLabel}`
      : `Priority LPs: ${priorityLps.join(", ")} · Mode: ${modeLabel}`;

  const howToApply =
    mode === "aggregation"
      ? tw
        ? [
            `優先接入：${priorityLps.join("、")}（按上表權重）。`,
            "在 SOR/聚合層為各 LP 設定權重（可按成交成功率每月再平衡）。",
            "同一客戶請求並行詢價，按權重合成深度或選最佳可成交檔。",
            "任一家斷流/拒單率升破閾值時，臨時把其權重降為 0 並重分配。",
            "壓力窗改用更保守權重或切到級聯，避免聚合在跳價時放大滑點。",
          ]
        : zh
          ? [
              `优先接入：${priorityLps.join("、")}（按上表权重）。`,
              "在 SOR/聚合层为各 LP 设定权重（可按成交成功率每月再平衡）。",
              "同一客户请求并行询价，按权重合成深度或选最佳可成交档。",
              "任一家断流/拒单率升破阈值时，临时把其权重降为 0 并重分配。",
              "压力窗改用更保守权重或切到级联，避免聚合在跳价时放大滑点。",
            ]
          : [
              `Onboard first: ${priorityLps.join(", ")} (weights in table).`,
              "Configure SOR/aggregation weights from the table (rebalance monthly on fill success).",
              "Quote in parallel per client request; blend depth by weight or pick best executable level.",
              "If a venue gaps or rejects above threshold, set its weight to 0 and redistribute.",
              "In stress windows, tighten weights or flip to cascade so aggregation does not amplify jumps.",
            ]
      : mode === "cascade"
        ? tw
          ? [
              `優先順序：${priorityLps.map((n, i) => `${i + 1}.${n}`).join(" → ")}。`,
              `主源 ${legs[0]?.name ?? "—"} 優先報價；超時/拒單/無深度時升級到次源。`,
              `次源 ${legs[1]?.name ?? "—"}、備援 ${legs[2]?.name ?? "—"} 僅在前序失敗時啟用。`,
              "記錄每次切換原因碼，供 TCA 與 last-look 覆盤。",
              "若後續多源分數拉近，可再評估改為權重聚合。",
            ]
          : zh
            ? [
                `优先顺序：${priorityLps.map((n, i) => `${i + 1}.${n}`).join(" → ")}。`,
                `主源 ${legs[0]?.name ?? "—"} 优先报价；超时/拒单/无深度时升级到次源。`,
                `次源 ${legs[1]?.name ?? "—"}、备援 ${legs[2]?.name ?? "—"} 仅在前序失败时启用。`,
                "记录每次切换原因码，供 TCA 与 last-look 复盘。",
                "若后续多源分数拉近，可再评估改为权重聚合。",
              ]
            : [
                `Priority order: ${priorityLps.map((n, i) => `${i + 1}.${n}`).join(" → ")}.`,
                `Primary ${legs[0]?.name ?? "—"} quotes first; escalate on timeout/reject/empty book.`,
                `Secondary ${legs[1]?.name ?? "—"} and backup ${legs[2]?.name ?? "—"} only after prior failure.`,
                "Log switch reason codes for TCA / last-look review.",
                "If peer scores tighten later, re-evaluate weighted aggregation.",
              ]
        : tw
          ? [
              `僅優先接入 ${priorityLps[0] ?? "—"}（單一 LP）。`,
              "完成 FIX Demo、授信與小額實盤後，再決定是否加次源做級聯。",
              "監控拒單/滑點；若單源風險過高，升級為級聯或聚合。",
              "不要在 PoC 前並行接入過多 LP，以免分散商務與技術資源。",
            ]
          : zh
            ? [
                `仅优先接入 ${priorityLps[0] ?? "—"}（单一 LP）。`,
                "完成 FIX Demo、授信与小额实盘后，再决定是否加次源做级联。",
                "监控拒单/滑点；若单源风险过高，升级为级联或聚合。",
                "不要在 PoC 前并行接入过多 LP，以免分散商务与技术资源。",
              ]
            : [
                `Onboard only ${priorityLps[0] ?? "—"} first (single LP).`,
                "After FIX demo, credit and small live fills, decide whether to add a cascade secondary.",
                "Watch rejects/slippage; escalate to cascade or aggregation if single-venue risk is high.",
                "Do not parallel-onboard many LPs before PoC — it splits commercial and engineering focus.",
              ];

  const peek = pool
    .slice(0, 3)
    .map((s) => `${s.name} ${s.score}`)
    .join(" · ");

  const dataNote = tw
    ? `權重與模式依據各 LP 倉庫實檔（產品表、定價、成本、延遲、時段、監管）與公開檢索；分數為相對 ${product} 的適配代理（${peek}…）。非實盤 FIX 檔位。模式三選一：權重聚合 / 級聯備援 / 單一 LP。`
    : zh
      ? `权重与模式依据各 LP 仓库实档（产品表、定价、成本、延迟、时段、监管）与公开检索；分数为相对 ${product} 的适配代理（${peek}…）。非实盘 FIX 档位。模式三选一：权重聚合 / 级联备援 / 单一 LP。`
      : `Weights/mode use each LP’s repository profile (products, pricing, cost, latency, hours, regulation) plus public research; scores are ${product}-relative proxies (${peek}…). Not live FIX levels. Mode is one of: weighted aggregation / cascade / single LP.`;

  return {
    mode,
    modeLabel,
    headline,
    rationale,
    product,
    priorityLps,
    legs,
    howToApply,
    dataNote,
  };
}

const QUOTE_API_RE =
  /spot|price|ticker|book|orderbook|frankfurter|er-api|exchange-rates|coinbase|coingecko|binance|kraken|okx|bybit/i;

function formatMarketPriceNote(q: ReferenceQuote): string {
  const parts: string[] = [];
  if (q.mid != null) parts.push(`mid=${q.mid}`);
  if (q.bid != null && q.ask != null) parts.push(`bbo=${q.bid}/${q.ask}`);
  else {
    if (q.bid != null) parts.push(`bid=${q.bid}`);
    if (q.ask != null) parts.push(`ask=${q.ask}`);
  }
  if (q.spreadBps != null) parts.push(`spread=${q.spreadBps.toFixed(2)}bps`);
  return parts.join(" · ");
}

/** Fill API-connect + quantitative metric columns on every quoting candidate leg. */
export function enrichQuotingLegsColumns(
  strategy: QuotingStrategy,
  lps: LpRecord[],
  scorecard?: QualityMetricsScorecard | null,
  assetClass?: AssetClass | string,
  locale: Locale = "en",
): QuotingStrategy {
  const bySlug = new Map(lps.map((l) => [l.slug, l]));
  const product = strategy.product;
  const legs = strategy.legs.map((leg) => {
    const lp = bySlug.get(leg.slug);
    const commercial = lp ? lookupLpApiConnect(lp) : undefined;
    const productApi = lp
      ? buildLpProductQuoteApi(lp, product, assetClass as AssetClass | undefined)
      : null;
    const hours = lp ? describeLpHours(lp, locale) : undefined;
    const metrics = summarizeScorecardMetricsForLp(leg.slug, scorecard);
    const apiConnect: ApiConnectStatus | undefined = productApi
      ? "yes"
      : commercial
        ? commercial.status === "yes"
          ? "unknown"
          : commercial.status
        : undefined;
    return {
      ...leg,
      apiConnect,
      apiProtocols: productApi?.protocol ?? commercial?.protocols.join(" / "),
      apiDocsUrl: productApi?.url,
      productQuoteUrl: productApi?.url,
      productQuoteLabel: productApi?.label,
      hoursOpen: hours?.openShort,
      hoursClosed: hours?.closedShort,
      hoursClosedDetail: hours?.closedDetail,
      metricsScore: metrics.score,
      metricsDetail: metrics.detail,
    };
  });
  return { ...strategy, legs };
}

export function summarizeScorecardMetricsForLp(
  slug: string,
  scorecard?: QualityMetricsScorecard | null,
): { score?: number; detail?: string } {
  if (!scorecard) return {};
  const parts: { label: string; score: number }[] = [];
  for (const m of scorecard.metrics) {
    if (m.status !== "proxy") continue;
    const row = m.perLp.find((p) => p.slug === slug);
    if (row?.score == null) continue;
    const label = m.name.split(/[ /／]/)[0] ?? m.id;
    parts.push({ label, score: row.score });
  }
  if (!parts.length) return {};
  const score = Math.round(parts.reduce((a, b) => a + b.score, 0) / parts.length);
  const detail = parts.map((p) => `${p.label} ${p.score}`).join(" · ");
  return { score, detail };
}

/**
 * Attach public reference price + copy-paste quote API URLs after config advice.
 * Every URL must be product-specific for `strategy.product` (never a bare homepage).
 */
export function attachQuoteApis(
  strategy: QuotingStrategy,
  liveApi?: QualityLiveApiBundle | null,
  opts?: { lps?: LpRecord[]; assetClass?: AssetClass | string },
): QuotingStrategy {
  const product = strategy.product;
  const quoteApis: QuoteApiPaste[] = [];
  const seen = new Set<string>();
  const push = (label: string, url: string, priceNote?: string, venueSymbol?: string) => {
    const u = url?.trim();
    if (!u || !/^https?:\/\//i.test(u) || seen.has(u)) return;
    if (!isProductSpecificQuoteUrl(u, venueSymbol)) return;
    // Must mention the product family somehow (compact symbol / venue encoding)
    const compact = product.toUpperCase().replace(/[\/\s-_]/g, "");
    const hay = u.toUpperCase();
    const hints = [
      compact,
      compact.replace(/USDT$|USDC$/, "USD"),
      compact.slice(0, 3),
      compact.slice(0, 6),
    ].filter((h) => h.length >= 3);
    if (!hints.some((h) => hay.includes(h)) && !venueSymbol) return;
    seen.add(u);
    quoteApis.push({ label, url: u, priceNote });
  };

  // Prefer per-LP product quote URLs from strategy legs / LP catalog
  for (const leg of strategy.legs) {
    if (leg.productQuoteUrl) {
      push(leg.productQuoteLabel ?? `${leg.name} ${product}`, leg.productQuoteUrl);
      continue;
    }
    const lp = opts?.lps?.find((l) => l.slug === leg.slug);
    if (!lp) continue;
    const q = buildLpProductQuoteApi(lp, product, opts?.assetClass as AssetClass | undefined);
    if (q) push(q.label, q.url, undefined, q.venueSymbol);
  }

  for (const ref of buildReferenceProductQuoteApis(product, opts?.assetClass as AssetClass | undefined)) {
    push(ref.label, ref.url, undefined, ref.venueSymbol);
  }

  let referenceQuote: ReferenceQuote | undefined;
  if (liveApi?.market?.sourceUrl) {
    const m = liveApi.market;
    referenceQuote = {
      symbol: m.symbol,
      mid: m.mid,
      bid: m.bid,
      ask: m.ask,
      spreadBps: m.spreadBps,
      source: m.source,
      sourceUrl: m.sourceUrl,
      asOf: m.asOf,
    };
    push(m.source, m.sourceUrl, formatMarketPriceNote(referenceQuote));
  }

  if (liveApi?.bookDepth?.sourceUrl) {
    const d = liveApi.bookDepth;
    const note = [
      d.bidSize != null ? `bidSz=${d.bidSize}` : null,
      d.askSize != null ? `askSz=${d.askSize}` : null,
      `levels=${d.levels}`,
    ]
      .filter(Boolean)
      .join(" · ");
    push(d.source, d.sourceUrl, note || undefined);
  }

  if (liveApi) {
    for (const a of liveApi.attempts) {
      if (!a.ok || a.access === "paid") continue;
      if (!QUOTE_API_RE.test(`${a.id} ${a.name} ${a.url}`)) continue;
      push(a.name, a.url, a.summary);
    }
  }

  if (!referenceQuote && !quoteApis.length) return strategy;

  return {
    ...strategy,
    referenceQuote,
    quoteApis: quoteApis.length ? quoteApis : undefined,
  };
}
