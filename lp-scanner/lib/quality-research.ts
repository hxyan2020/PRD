import { localizedLpLists } from "@/lib/i18n/lp-display";
import { enrichQualitySteps } from "@/lib/quality-evidence";
import { buildQualityLpCards, type QualityLpCard } from "@/lib/quality-lp-cards";
import {
  buildQualityMetricsScorecard,
  type QualityMetricsScorecard,
} from "@/lib/quality-metrics-scorecard";
import {
  applyUnavailableStepSkips,
  buildApiPrefetchInventory,
  type ApiPrefetchInventory,
} from "@/lib/quality-api-gates";
import type { QualityLiveApiBundle } from "@/lib/quality-live-apis";
import { marketSummaryLine } from "@/lib/quality-live-apis";
import {
  buildIntegrationFeasibility,
  type IntegrationFeasibility,
} from "@/lib/lp-integration";
import {
  attachQuoteApis,
  buildQuotingStrategy,
  enrichQuotingLegsColumns,
  type QuotingStrategy,
} from "@/lib/quoting-strategy";
import { formatOptimalRegions, resolveOptimalRegions } from "@/lib/regions";
import { resolveProduct, type ProductProfile } from "@/lib/products";
import type { Locale, LpRecord, RankedLp } from "@/lib/types";
import { dateLocale, isZh, traditionalizeDeep, toTraditionalChinese } from "@/lib/i18n/locale";

export type {
  QualityLpCard,
  QuotingStrategy,
  QualityMetricsScorecard,
  IntegrationFeasibility,
};

export type QualityStepStatus = "pending" | "running" | "done" | "warn" | "skipped";

/** Product-fit traffic light for proxy quality scores (0–100). */
export type ScoreBand = "green" | "yellow" | "red";

export type QualityDataSource = {
  id: string;
  name: string;
  available: boolean;
  url?: string;
  howToGet?: string;
  note?: string;
  /** open / closed / paid — from API prefetch classification */
  access?: "open" | "closed" | "paid";
};

export type QualityChartSeries = {
  label: string;
  value: number;
  band?: ScoreBand;
};

export type QualityCandlePoint = {
  /** Unix seconds */
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v?: number;
};

/** Where the plotted numbers actually came from — never omit when charting. */
export type ChartDataOrigin = "live" | "repo-proxy" | "synthetic" | "unavailable";

export type QualityLinePoint = {
  /** Unix seconds */
  t: number;
  v: number;
};

export type QualityChart = {
  id: string;
  title: string;
  kind: "bar" | "hbar" | "candles" | "table" | "empty" | "line";
  unit?: string;
  series: QualityChartSeries[];
  /** Present when kind === "candles". */
  candles?: QualityCandlePoint[];
  candleMeta?: {
    source: string;
    sourceUrl?: string;
    interval: string;
    note?: string;
    bars: number;
    from?: string;
    to?: string;
  };
  /** Present when kind === "table". */
  tableHeaders?: string[];
  tableRows?: string[][];
  /** Present when kind === "line". */
  linePoints?: QualityLinePoint[];
  /** Provenance badge — required for honest display. */
  origin?: ChartDataOrigin;
  /** When kind === "empty": why there is no plot. */
  emptyReason?: string;
  analysis: string;
};

export type QualityStep = {
  id: string;
  index: number;
  title: string;
  action: string;
  result: string;
  /** Longer analysis narrative — UI types this out per step. */
  analysis?: string;
  details: string[];
  status: QualityStepStatus;
  pros: string[];
  cons: string[];
  dataSources?: QualityDataSource[];
  charts?: QualityChart[];
  /** Present when the step was skipped because required APIs are closed/paid. */
  skipReason?: string;
};

export type DataBottleneck = {
  hit: boolean;
  message: string;
  gaps: string[];
};

export type QualitySubjectScore = {
  name: string;
  slug: string;
  score: number;
  band: ScoreBand;
  usedByVantage: boolean;
  logoUrl?: string;
  offersProduct: boolean;
  /** Short product-fit reason from ranking/KB. */
  reason?: string;
};

export type QualityReport = {
  mode: "product" | "lp";
  subject: string;
  product?: string;
  locale: Locale;
  generatedAt: string;
  overallScore: number;
  overallBand: ScoreBand;
  verdict: string;
  summaryPros: string[];
  summaryCons: string[];
  steps: QualityStep[];
  subjects: QualitySubjectScore[];
  /** Per-LP cards (product mode: all related LPs; collapsed in UI by default). */
  lpCards: QualityLpCard[];
  /** Product-level quoting recommendation after multi-LP quality run. */
  quotingStrategy?: QuotingStrategy;
  /** Integration feasibility for priority LPs (API / fees / BD contact). */
  integrationFeasibility?: IntegrationFeasibility;
  /** Final-report quantitative metrics (METRICS + weighted scorecard). */
  metricsScorecard: QualityMetricsScorecard;
  dataBottleneck: DataBottleneck;
  /** Extra findings from KB ranking + optional live public lookup. */
  liveFindings: string[];
  /** Real public-API attempts for this run (success summaries or explicit gaps). */
  liveApi?: QualityLiveApiBundle;
  /** Prefetch inventory built before steps run (open / closed / paid). */
  apiPrefetch?: ApiPrefetchInventory;
  disclaimer: string;
};

export function scoreBand(score: number): ScoreBand {
  if (score >= 85) return "green";
  if (score >= 65) return "yellow";
  return "red";
}

export function scoreBandLabel(band: ScoreBand, locale: Locale): string {
  if (locale === "zh-TW") {
    return band === "green" ? "綠 · 高適配" : band === "yellow" ? "黃 · 可候選" : "紅 · 偏弱";
  }
  if (locale === "zh-CN") {
    return band === "green" ? "绿 · 高适配" : band === "yellow" ? "黄 · 可候选" : "红 · 偏弱";
  }
  return band === "green" ? "Green · strong fit" : band === "yellow" ? "Yellow · usable" : "Red · weak fit";
}

function hoursFitForSession(hours: LpRecord["hours"], session: string): boolean {
  if (session === "24/7") return hours === "24/7" || hours === "mixed";
  if (session === "24/5") return hours === "24/5" || hours === "mixed";
  return true;
}

function offersSymbol(
  lp: LpRecord,
  symbol?: string,
  assetClass?: string,
): boolean {
  if (
    symbol &&
    lp.products.some(
      (p) =>
        p.toUpperCase().replace(/[\/\s-_]/g, "") ===
        symbol.replace(/[\/\s-_]/g, ""),
    )
  ) {
    return true;
  }
  if (assetClass && lp.assetClasses.includes(assetClass as LpRecord["assetClasses"][number])) {
    return true;
  }
  return false;
}

/** Product-relative proxy quality score clamped to 0–100. */
export function computeLpProductScore(
  lp: LpRecord,
  opts: {
    scoreKey: keyof LpRecord["scoreHints"];
    session: string;
    symbol?: string;
    assetClass?: string;
  },
): number {
  const offers = offersSymbol(lp, opts.symbol, opts.assetClass);
  const fit = hoursFitForSession(lp.hours, opts.session);
  return Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (lp.scoreHints[opts.scoreKey] ?? 50) * 0.45 +
          lp.pricingQuality * 6 +
          (fit ? 8 : -10) +
          (lp.usedByVantage ? 6 : 0) +
          ({ "ultra-low": 6, low: 4, medium: 2 }[lp.latencyProfile] ?? 0) +
          (offers ? 8 : -12),
      ),
    ),
  );
}

/** Infer score family when LP quality is run without an explicit product. */
export function inferScoreContext(lp?: LpRecord, product?: string): {
  profile: ProductProfile | null;
  symbol?: string;
  scoreKey: keyof LpRecord["scoreHints"];
  session: string;
  assetClass?: string;
} {
  if (product) {
    const profile = resolveProduct(product);
    return {
      profile,
      symbol: profile?.symbol ?? product.toUpperCase(),
      scoreKey: profile?.scoreKey ?? "fxMajors",
      session: profile?.session ?? "mixed",
      assetClass: profile?.assetClass,
    };
  }
  if (!lp) {
    return { profile: null, scoreKey: "fxMajors", session: "mixed" };
  }
  if (lp.category === "crypto" || lp.assetClasses.includes("crypto")) {
    return {
      profile: resolveProduct("BTCUSD"),
      symbol: "BTCUSD",
      scoreKey: "crypto",
      session: "24/7",
      assetClass: "crypto",
    };
  }
  if (lp.scoreHints.gold >= 75 && lp.scoreHints.gold >= lp.scoreHints.fxMajors) {
    return {
      profile: resolveProduct("XAUUSD"),
      symbol: "XAUUSD",
      scoreKey: "gold",
      session: "24/5",
      assetClass: "metals",
    };
  }
  return {
    profile: null,
    scoreKey: "fxMajors",
    session: lp.hours === "24/7" ? "24/7" : "24/5",
    assetClass: lp.assetClasses[0],
  };
}

/** Critical inputs needed for a firm LP quality call that this scanner may lack. */
export function assessDataAvailability(args: {
  locale: Locale;
  primary?: LpRecord;
  subjects: LpRecord[];
  symbol?: string;
  scoreKey: keyof LpRecord["scoreHints"];
  profileAssetClass?: string;
}): DataBottleneck {
  const { locale, primary, subjects, symbol, scoreKey, profileAssetClass } = args;
  const zh = isZh(locale);
  const gaps: string[] = [];

  // Live market / fill telemetry is never available in this app — always a structural gap.
  gaps.push(
    zh
      ? "无实时 FIX 盘口 / 可成交深度 / TCA 成交样本（仅有知识库与仓库代理）"
      : "No live FIX book / executable depth / TCA fill sample (KB + repository proxies only)",
  );
  gaps.push(
    zh
      ? "无 last look 时长、拒单率与拒单码实测"
      : "No measured last-look window, reject rate, or reject-code telemetry",
  );
  gaps.push(
    zh
      ? "无新闻窗 / 压力市实盘滑点与成交结果"
      : "No live news-window / stress-session fill & slippage results",
  );

  if (subjects.length < 2) {
    gaps.push(
      zh ? "对比样本不足（缺少备源 LP）" : "Peer comparison set too thin (no secondary LP)",
    );
  }

  if (primary) {
    const offers =
      (symbol &&
        primary.products.some(
          (p) =>
            p.toUpperCase().replace(/[\/\s-_]/g, "") ===
            symbol.replace(/[\/\s-_]/g, ""),
        )) ||
      (profileAssetClass && primary.assetClasses.includes(profileAssetClass as LpRecord["assetClasses"][number]));
    if (!offers) {
      gaps.push(
        zh
          ? `仓库未明确覆盖标的 ${symbol ?? "—"}，可成交性无法从现有数据确认`
          : `Repository has no explicit coverage for ${symbol ?? "—"} — executability cannot be confirmed from available data`,
      );
    }

    const hint = primary.scoreHints[scoreKey];
    if (hint == null || hint < 55) {
      gaps.push(
        zh
          ? "该品种家族能力分缺失或偏低，深度/覆盖判断证据不足"
          : "Family capability score missing or soft — weak evidence for depth/coverage judgment",
      );
    }

    if (localizedLpLists(primary, locale).weaknesses.length === 0) {
      gaps.push(
        zh
          ? "知识库缺少已知局限/订单处理政策线索"
          : "KB lacks documented weaknesses / order-handling policy clues",
      );
    }

    if (
      primary.regulation.length === 0 ||
      primary.regulation.some((r) => /unverified/i.test(r))
    ) {
      gaps.push(
        zh
          ? "监管/法律实体标签未核实，授信评估缺数据"
          : "Regulation / legal-entity tags unverified — credit assessment lacks data",
      );
    }

    if (!primary.kbBodyEn?.trim() && !primary.kbBodyZh?.trim() && !primary.notes?.trim()) {
      gaps.push(
        zh ? "LP 档案正文几乎为空" : "LP profile body is nearly empty",
      );
    }
  } else {
    gaps.push(zh ? "未找到可评估的主测 LP" : "No primary LP subject available to assess");
  }

  // Bottleneck when live telemetry is missing AND at least one subject-specific gap,
  // or when we have no primary — i.e. data availability blocks a firm quality call.
  const subjectSpecific = gaps.length > 3; // first 3 are always the live-data gaps
  const hit = !primary || subjectSpecific || gaps.length >= 3;

  const message = hit
    ? zh
      ? `数据可得性是瓶颈：在补齐实盘 TCA / 拒单 / 压力窗样本之前，无法给出确定的 LP 质量结论。缺口：${gaps.slice(0, 4).join("；")}${gaps.length > 4 ? "…" : ""}`
      : `Data availability is the bottleneck: a definitive LP quality call is blocked until live TCA / rejects / stress-window samples exist. Gaps: ${gaps.slice(0, 4).join("; ")}${gaps.length > 4 ? "…" : ""}`
    : zh
      ? "当前代理数据足以做探索性排序，但仍非实盘质量证明。"
      : "Proxy data is enough for exploratory ranking, not a live quality proof.";

  const out = { hit, message, gaps };
  return locale === "zh-TW" ? traditionalizeDeep(out) : out;
}

function delayHint(ms: number) {
  return ms;
}

export function buildQualityReport(args: {
  mode: "product" | "lp";
  locale: Locale;
  product?: string;
  lps: LpRecord[];
  rankings?: RankedLp[];
  /** Optional live public findings (Wikipedia/DDG etc.) already fetched by the API. */
  liveFindings?: string[];
  /** Optional per-LP live blurbs keyed by slug (from public LP research). */
  liveBySlug?: Record<string, string[]>;
  /** Real public-API bundle (market tick, book, website probes, explicit gaps). */
  liveApi?: QualityLiveApiBundle;
}): QualityReport {
  const {
    mode,
    locale,
    product,
    lps,
    rankings,
    liveFindings: incomingLive = [],
    liveBySlug = {},
    liveApi,
  } = args;
  const zh = isZh(locale);

  // Product mode: every related (offersProduct) LP, priority high→low. Fall back to all ranked.
  const relatedRankings =
    mode === "product" && rankings?.length
      ? (() => {
          const offered = rankings.filter((r) => r.offersProduct);
          return offered.length ? offered : rankings;
        })()
      : undefined;

  const subjects =
    mode === "product" && relatedRankings
      ? relatedRankings.map((r) => r.lp)
      : mode === "lp"
        ? lps.slice(0, Math.max(1, lps.length))
        : lps.slice(0, 1);

  const primary = subjects[0];
  const peers = subjects.slice(1);

  const ctx = inferScoreContext(primary, product);
  const profile = ctx.profile;
  const symbol = ctx.symbol;
  const scoreKey = ctx.scoreKey;
  const session = ctx.session;

  const rankById = new Map((rankings ?? []).map((r) => [r.lp.id, r]));

  const subjectScores: QualitySubjectScore[] = subjects.map((s) => {
    const score = computeLpProductScore(s, {
      scoreKey,
      session,
      symbol,
      assetClass: ctx.assetClass ?? profile?.assetClass,
    });
    const ranked = rankById.get(s.id);
    return {
      name: s.name,
      slug: s.slug,
      logoUrl: s.logoUrl,
      score,
      band: scoreBand(score),
      usedByVantage: s.usedByVantage,
      offersProduct: ranked?.offersProduct ?? offersSymbol(s, symbol, ctx.assetClass ?? profile?.assetClass),
      reason: ranked?.reasons[0] ?? ranked?.liveNotes[0],
    };
  });

  const dataBottleneck = assessDataAvailability({
    locale,
    primary,
    subjects,
    symbol,
    scoreKey,
    profileAssetClass: ctx.assetClass ?? profile?.assetClass,
  });

  const kbLiveNotes = (rankings ?? [])
    .slice(0, 3)
    .flatMap((r) => r.liveNotes.slice(0, 2).map((n) => `${r.lp.name}: ${n}`));
  const apiLiveNotes: string[] = [];
  const mktNote = marketSummaryLine(liveApi?.market, locale);
  if (mktNote) apiLiveNotes.push(mktNote);
  if (liveApi?.bookDepth) {
    apiLiveNotes.push(
      zh
        ? `公开L1深度 ${liveApi.bookDepth.source}: bidSz=${liveApi.bookDepth.bidSize ?? "—"} askSz=${liveApi.bookDepth.askSize ?? "—"}`
        : `Public L1 depth ${liveApi.bookDepth.source}: bidSz=${liveApi.bookDepth.bidSize ?? "—"} askSz=${liveApi.bookDepth.askSize ?? "—"}`,
    );
  }
  if (liveApi?.candles?.stats) {
    const st = liveApi.candles.stats;
    apiLiveNotes.push(
      zh
        ? `历史日K ${liveApi.candles.source}: ${st.bars}根 ${st.from}→${st.to} 收益${st.returnPct.toFixed(2)}%`
        : `Historical daily K-line ${liveApi.candles.source}: ${st.bars} bars ${st.from}→${st.to} return ${st.returnPct.toFixed(2)}%`,
    );
  }
  const failedApi = (liveApi?.attempts ?? [])
    .filter((a) => !a.ok && (a.id.startsWith("lp-") || a.id === "fx-bbo" || a.id === "market-tick"))
    .slice(0, 4)
    .map((a) =>
      zh
        ? `无法获取 · ${a.name}：${a.howToGet ?? a.error ?? ""}`
        : `Unavailable · ${a.name}: ${a.howToGet ?? a.error ?? ""}`,
    );
  apiLiveNotes.push(...failedApi);
  const liveFindings = [...apiLiveNotes, ...incomingLive, ...kbLiveNotes].slice(0, 12);

  const steps: QualityStep[] = [];

  // 1 Scope
  steps.push({
    id: "scope",
    index: 1,
    title: zh ? "界定测试范围与流量模型" : "Define scope & flow model",
    action: zh
      ? `对照知识库与仓库，确认标的${symbol ? ` ${symbol}` : ""}、时段需求（${session}）及候选 LP 集合。`
      : `Map subject${symbol ? ` ${symbol}` : ""}, session need (${session}) and candidate LP set from repository + KB.`,
    result: zh
      ? `候选 ${subjects.map((s) => s.name).join("、")}；主测对象 ${primary?.name ?? "—"}.`
      : `Candidates: ${subjects.map((s) => s.name).join(", ")}; primary: ${primary?.name ?? "—"}.`,
    details: subjects.map((s) =>
      zh
        ? `${s.name} · ${s.category} · Vantage在用:${s.usedByVantage ? "是" : "否"} · 开市 ${s.hours} · 休市见仓库时段列`
        : `${s.name} · ${s.category} · Vantage-used:${s.usedByVantage ? "yes" : "no"} · open ${s.hours} · closed window on hours column`,
    ),
    status: subjects.length < 2 ? "warn" : "done",
    pros: primary
      ? [
          zh
            ? `主测对象产品契合：${localizedLpLists(primary, locale).bestFor.slice(0, 2).join("、") || primary.category}`
            : `Primary fit: ${localizedLpLists(primary, locale).bestFor.slice(0, 2).join(", ") || primary.category}`,
        ]
      : [],
    cons: subjects.length < 2
      ? [zh ? "对比样本偏少，建议至少再测 1 家备源" : "Thin peer set — add at least one secondary LP"]
      : [],
  });

  // 1b Data availability gate — presents API prefetch inventory
  const prefetchPreview = liveApi
    ? buildApiPrefetchInventory(liveApi, locale)
    : undefined;
  const prefetchDetails = prefetchPreview
    ? [
        prefetchPreview.summaryLine,
        ...(prefetchPreview.open.length
          ? [
              zh
                ? `开放 API：${prefetchPreview.open.map((i) => i.name).join("、")}`
                : `Open APIs: ${prefetchPreview.open.map((i) => i.name).join(", ")}`,
            ]
          : []),
        ...(prefetchPreview.closed.length
          ? [
              zh
                ? `不开放/失败：${prefetchPreview.closed.map((i) => i.name).join("、")}`
                : `Closed/failed: ${prefetchPreview.closed.map((i) => i.name).join(", ")}`,
            ]
          : []),
        ...(prefetchPreview.paid.length
          ? [
              zh
                ? `需购买/商务：${prefetchPreview.paid.map((i) => i.name).join("、")}`
                : `Paid/commercial: ${prefetchPreview.paid.map((i) => i.name).join(", ")}`,
            ]
          : []),
        ...dataBottleneck.gaps,
      ]
    : dataBottleneck.gaps;
  steps.push({
    id: "data",
    index: 2,
    title: zh ? "数据可得性检查（API 预取）" : "Data availability check (API prefetch)",
    action: zh
      ? "开测后先自动捞取公开 API；对不开放或需购买的来源逐项注明；后续依赖这些数据的步骤将跳过。"
      : "On start, auto-prefetch public APIs; mark closed or paid sources; later steps that need them are skipped.",
    result: prefetchPreview
      ? prefetchPreview.summaryLine
      : dataBottleneck.hit
        ? zh
          ? "已命中：数据可得性是瓶颈。"
          : "Hit: data availability is the bottleneck."
        : zh
          ? "代理数据可用；仍需 PoC 验证。"
          : "Proxy data usable; PoC still required.",
    details: prefetchDetails,
    status: dataBottleneck.hit ? "warn" : "done",
    pros: dataBottleneck.hit
      ? []
      : [zh ? "仓库/知识库足以做探索性排序" : "Repository/KB enough for exploratory ranking"],
    cons: dataBottleneck.hit
      ? [
          zh
            ? "数据可得性是瓶颈 — 在补齐实盘样本前，质量结论只能是代理分；依赖缺口 API 的步骤已跳过"
            : "Data availability is the bottleneck — quality verdict stays proxy-only until live samples exist; steps needing gap APIs are skipped",
          ...dataBottleneck.gaps.slice(0, 3),
        ]
      : dataBottleneck.gaps.slice(0, 2),
  });

  // 2 Executable coverage — use actual repository product lists + family scores
  const coverageDetails = subjects.map((s) => {
    const hint = s.scoreHints[scoreKey] ?? 50;
    const scored = subjectScores.find((x) => x.slug === s.slug);
    const offers = scored?.offersProduct ?? offersSymbol(s, symbol, ctx.assetClass ?? profile?.assetClass);
    return zh
      ? `${s.name}: 相对 ${symbol ?? "—"} 代理分 ${scored?.score ?? "—"}/100（${scoreBandLabel(scored?.band ?? "red", locale)}）；家族能力 ${hint}/100；显式覆盖 ${offers ? "是" : "弱/否"}；定价 ${s.pricingQuality}/5`
      : `${s.name}: ${symbol ?? "—"} proxy ${scored?.score ?? "—"}/100 (${scoreBandLabel(scored?.band ?? "red", locale)}); family ${hint}/100; explicit coverage ${offers ? "yes" : "weak/no"}; pricing ${s.pricingQuality}/5`;
  });
  const coverageBlocked =
    dataBottleneck.gaps.some((g) =>
      /FIX|depth|TCA|覆盖|coverage|executab/i.test(g),
    );
  steps.push({
    id: "coverage",
    index: 3,
    title: zh ? "可成交流动性与深度代理" : "Executable coverage & depth proxy",
    action: zh
      ? "不用营销最优价，而用仓库产品表 + 能力评分 + 定价质量作可成交深度代理（实盘扫单需在 PoC 验证）。"
      : "Prefer executable proxies over marketing TOB: product list + capability score + pricing quality (confirm with live sweeps in PoC).",
    result: coverageDetails[0] ?? (zh ? "无数据" : "No data"),
    details: coverageDetails,
    status: coverageBlocked ? "warn" : "done",
    pros: primary && (primary.scoreHints[scoreKey] ?? 0) >= 80
      ? [zh ? "主测对象在该品种家族评分高（≥80）" : "Primary scores high on this product family (≥80)"]
      : [],
    cons: [
      ...(primary && (primary.scoreHints[scoreKey] ?? 0) < 60
        ? [zh ? "家族评分偏低，需实盘确认是否可成交" : "Low family score — confirm executability live"]
        : [zh ? "深度为代理指标，非正式盘口档位" : "Depth is a proxy, not live book levels"]),
      ...(coverageBlocked
        ? [
            zh
              ? "数据可得性瓶颈：无实盘档位/扫单样本，本步不能当作质量定论"
              : "Data-availability bottleneck: no live book/sweep sample — this step is not a quality proof",
          ]
        : []),
    ],
  });

  // 4 Cost & pricing
  steps.push({
    id: "cost",
    index: 4,
    title: zh ? "有效成本与定价质量" : "Effective cost & pricing quality",
    action: zh
      ? "比较成本档、定价质量评级，并提示综合成本=价差+滑点+费用+融资（需 TCA 实盘）。"
      : "Compare cost tier + pricing quality; remind all-in cost = spread + slippage + fees + financing (needs live TCA).",
    result: subjects
      .map((s) => `${s.name}: ${s.costTier} / ${s.pricingQuality}/5`)
      .join(zh ? "；" : "; "),
    details: subjects.map((s) =>
      zh
        ? `${s.name} 成本 ${s.costTier}，定价 ${s.pricingQuality}/5，延迟档 ${s.latencyProfile}`
        : `${s.name} cost ${s.costTier}, pricing ${s.pricingQuality}/5, latency ${s.latencyProfile}`,
    ),
    status: "done",
    pros:
      primary && primary.pricingQuality >= 4
        ? [zh ? "定价质量评级 ≥4/5" : "Pricing quality ≥4/5"]
        : [],
    cons: [
      ...(primary && (primary.costTier === "high" || primary.costTier === "negotiated")
        ? [zh ? "成本偏协商/偏高，需按量建模" : "Cost negotiated/high — model at your volume"]
        : []),
      ...(dataBottleneck.hit
        ? [
            zh
              ? "数据可得性瓶颈：无 TCA 样本，有效成本无法证实"
              : "Data-availability bottleneck: no TCA sample — effective cost unproven",
          ]
        : []),
    ],
  });

  // 5 Session fit
  steps.push({
    id: "session",
    index: 5,
    title: zh ? "时段 / 会话匹配" : "Hours / session fit",
    action: zh
      ? `品种会话需求 ${session}；核对各 LP hours 是否匹配（加密需 24/7）。`
      : `Product session need ${session}; check LP hours (crypto needs 24/7).`,
    result: subjects
      .map(
        (s) =>
          `${s.name}: ${s.hours} → ${
            hoursFitForSession(s.hours, session)
              ? zh
                ? "匹配"
                : "fit"
              : zh
                ? "不匹配"
                : "mismatch"
          }`,
      )
      .join(zh ? "；" : "; "),
    details: subjects.map((s) => {
      const optimal = formatOptimalRegions(resolveOptimalRegions(s.slug, s.optimalRegions), locale);
      return zh
        ? `${s.name} 足迹 ${s.regions.slice(0, 4).join("、")} · 最优区域 ${optimal}`
        : `${s.name} footprint ${s.regions.slice(0, 4).join(", ")} · optimal ${optimal}`;
    }),
    status: primary && hoursFitForSession(primary.hours, session) ? "done" : "warn",
    pros:
      primary && hoursFitForSession(primary.hours, session)
        ? [zh ? "主测对象时段匹配" : "Primary hours fit"]
        : [],
    cons:
      primary && !hoursFitForSession(primary.hours, session)
        ? [zh ? "时段不匹配可能导致假价/拒单" : "Session mismatch risks stale quotes / rejects"]
        : [],
  });

  // 6 Latency / tech
  steps.push({
    id: "latency",
    index: 6,
    title: zh ? "延迟与技术画像" : "Latency & technology profile",
    action: zh
      ? "基于仓库延迟档位评估；建议在目标机房（如 LD4/SG3）测 quote→ack 与 order→fill 的 p95。"
      : "Use repository latency tier; recommend measuring quote→ack and order→fill p95 from your colo (e.g. LD4/SG3).",
    result: subjects.map((s) => `${s.name}: ${s.latencyProfile}`).join(zh ? "；" : "; "),
    details: [
      zh
        ? "技术 PoC 应含 FIX 一致性、断线恢复、drop copy、品种映射。"
        : "Tech PoC should include FIX conformance, reconnect, drop copy, symbol mapping.",
    ],
    status: "done",
    pros:
      primary && (primary.latencyProfile === "ultra-low" || primary.latencyProfile === "low")
        ? [zh ? "延迟档位适合活跃/敏感流量" : "Latency tier suitable for active/sensitive flow"]
        : [],
    cons:
      primary?.category === "technology"
        ? [zh ? "技术层非资产负债表 LP，需叠加真实场所" : "Tech layer is not a balance-sheet LP — pair with venues"]
        : [],
  });

  // 7 Last look / fill policy
  steps.push({
    id: "lastlook",
    index: 7,
    title: zh ? "Last look / 成交与拒单政策" : "Last look / fill & reject policy",
    action: zh
      ? "从知识库弱点与类别推断风险点；要求书面 last look 时长与拒单码，并用受控流实测。"
      : "Infer risk from KB weaknesses/category; demand written last-look windows + reject codes; verify with controlled flow.",
    result: zh
      ? `${primary?.name ?? "LP"}：${(primary ? localizedLpLists(primary, locale).weaknesses[0] : undefined) ?? "需向 LP 索取订单处理政策"} · 数据可得性瓶颈：无拒单实测`
      : `${primary?.name ?? "LP"}: ${(primary ? localizedLpLists(primary, locale).weaknesses[0] : undefined) ?? "request order-handling policy from LP"} · data-availability bottleneck: no reject telemetry`,
    details: [
      ...subjects.flatMap((s) =>
        localizedLpLists(s, locale).weaknesses.slice(0, 2).map((w) => `${s.name}: ${w}`),
      ),
      zh
        ? "已命中数据可得性瓶颈：缺少 last look / 拒单码实测，本步不能定论"
        : "Hit data-availability bottleneck: missing last-look / reject-code measurements — cannot conclude this step",
    ],
    status: "warn",
    pros: [
      zh
        ? "略宽但可成交的价格往往优于频繁拒单的诱饵盘"
        : "Slightly wider but executable prices often beat teaser quotes that reject",
    ],
    cons: [
      zh
        ? "数据可得性是瓶颈：未实测拒单率前，不得把营销价差当作有效成本"
        : "Data availability is the bottleneck: do not treat marketing spreads as effective cost until reject rates are measured",
    ],
  });

  // 8 Stress readiness
  steps.push({
    id: "stress",
    index: 8,
    title: zh ? "压力与新闻窗口就绪度" : "Stress / news-window readiness",
    action: zh
      ? "规划 NFP/央行、开盘、展期、清淡亚太、加密周末等窗口；对比平静市 vs 压力市有效成本。"
      : "Plan NFP/CB, opens, rollover, thin Asia, crypto weekend windows; compare quiet vs stress effective cost.",
    result: zh
      ? `主测 ${primary?.name} 建议压力清单已生成；同业对照 ${peers.map((p) => p.name).join("、") || "无"}。`
      : `Stress checklist generated for ${primary?.name}; peers ${peers.map((p) => p.name).join(", ") || "none"}.`,
    details: zh
      ? [
          "非农 / 央行决议时段：记录拒单与滑点对称性",
          "开盘与展期：观察价差跳变与冻结时长",
          "清淡时段：检查报价空洞与陈旧 tick",
          symbol?.includes("BTC") || primary?.category === "crypto"
            ? "加密：周末跳空与 24/7 深度"
            : "传统品种：24/5 收市前后流动性塌陷",
        ]
      : [
          "NFP / CB windows: log rejects + slippage symmetry",
          "Opens & rollover: spread jumps and freeze duration",
          "Thin sessions: quote gaps / stale ticks",
          symbol?.includes("BTC") || primary?.category === "crypto"
            ? "Crypto: weekend gaps + 24/7 depth"
            : "Traditional: liquidity collapse around 24/5 closes",
        ],
    status: "warn",
    pros: primary?.usedByVantage
      ? [zh ? "Vantage 在用路径已知，压力事故可对照历史" : "Known Vantage path — can compare to historical incidents"]
      : [],
    cons: [
      zh
        ? "数据可得性是瓶颈：本步骤为计划性评估，非实盘压力成交结果"
        : "Data availability is the bottleneck: this step is a planned assessment, not live stress fill results",
    ],
  });

  // 9 Counterparty
  steps.push({
    id: "counterparty",
    index: 9,
    title: zh ? "对手方、监管与授信" : "Counterparty, regulation & credit",
    action: zh
      ? "核对监管标签、区域、授信/协商成本提示；签约前核实法律实体与牌照登记。"
      : "Check regulation tags, regions, credit/negotiated-cost hints; verify legal entity + licence register before contracting.",
    result: primary
      ? zh
        ? `${primary.name} 监管：${primary.regulation.join("、") || "未核实"}；区域：${primary.regions.join("、")}`
        : `${primary.name} regulation: ${primary.regulation.join(", ") || "unverified"}; regions: ${primary.regions.join(", ")}`
      : "—",
    details: subjects.map((s) =>
      zh
        ? `${s.name}: ${(s.regulation.length ? s.regulation : ["Unverified"]).join("、")}`
        : `${s.name}: ${(s.regulation.length ? s.regulation : ["Unverified"]).join(", ")}`,
    ),
    status: primary?.regulation.some((r) => /unverified/i.test(r)) ? "warn" : "done",
    pros: primary && primary.regulation.length > 0 && !primary.regulation.some((r) => /unverified/i.test(r))
      ? [zh ? "仓库中有明确监管标签" : "Clear regulation tags in repository"]
      : [],
    cons: [
      zh
        ? "品牌 ≠ 签约实体；授信与隔离条款需法务/财务确认"
        : "Brand ≠ contracting entity; credit/segregation needs legal/finance sign-off",
    ],
  });

  // 10 Pros cons synthesis
  const primaryLists = primary ? localizedLpLists(primary, locale) : null;
  const summaryPros = [
    ...(primaryLists?.strengths.slice(0, 3) ?? []),
    ...(primary?.usedByVantage
      ? [zh ? "已标记 Vantage 在用，集成路径熟悉" : "Marked used by Vantage — known integration path"]
      : []),
  ];
  const summaryCons = [
    ...(dataBottleneck.hit
      ? [
          zh
            ? "数据可得性是瓶颈 — 缺实盘 TCA / 拒单 / 压力窗样本"
            : "Data availability is the bottleneck — missing live TCA / rejects / stress-window samples",
        ]
      : []),
    ...(primaryLists?.weaknesses.slice(0, 3) ?? []),
    ...(primary && !hoursFitForSession(primary.hours, session)
      ? [zh ? "与标的会话时段不完全匹配" : "Incomplete session match for the product"]
      : []),
  ];
  steps.push({
    id: "proscons",
    index: 10,
    title: zh ? "优势 / 局限综合" : "Pros / cons synthesis",
    action: zh
      ? "汇总知识库优势/局限 + 本轮度量代理结果，突出对交易台决策有用的对比点。"
      : "Merge KB strengths/weaknesses with this run’s proxy metrics for desk-useful contrast.",
    result: zh
      ? `优势 ${summaryPros.length} 条，局限 ${summaryCons.length} 条（见报告）。`
      : `${summaryPros.length} pros, ${summaryCons.length} cons (see report).`,
    details: [
      ...summaryPros.map((p) => (zh ? `优势: ${p}` : `Pro: ${p}`)),
      ...summaryCons.map((c) => (zh ? `局限: ${c}` : `Con: ${c}`)),
      ...liveFindings.slice(0, 3).map((f) => (zh ? `实据: ${f}` : `Evidence: ${f}`)),
    ],
    status: "done",
    pros: summaryPros.slice(0, 4),
    cons: summaryCons.slice(0, 4),
  });

  // 11 Verdict — product-relative score with traffic-light band
  const overall = subjectScores[0]?.score ?? 0;
  const overallBand = scoreBand(overall);
  const bandLabel = scoreBandLabel(overallBand, locale);

  const baseVerdict = zh
    ? overallBand === "green"
      ? `${primary?.name} 对 ${symbol ?? "标的"} 呈绿色高适配（${overall}/100）：按最终方法论进入「影子行情 → 小额实盘」（已接入 LP 可跳过完整 UAT）；新闻窗扫单必做。`
      : overallBand === "yellow"
        ? `${primary?.name} 对 ${symbol ?? "标的"} 呈黄色可候选（${overall}/100）：补历史回测异常规则 + 真实行情影子，再测 last look/拒单与有效成本。`
        : `${primary?.name} 对 ${symbol ?? "标的"} 呈红色偏弱（${overall}/100）：仅作探索；优先验证覆盖与时段，或换更高分备源。`
    : overallBand === "green"
      ? `${primary?.name} is green / strong fit for ${symbol ?? "this product"} (${overall}/100) — follow final methodology: live quote shadow → small live fills (skip full UAT if LP already connected); include news-window sweeps.`
      : overallBand === "yellow"
        ? `${primary?.name} is yellow / usable for ${symbol ?? "this product"} (${overall}/100) — add historical anomaly backtest + live MD shadow, then measure last-look/rejects and all-in cost.`
        : `${primary?.name} is red / weak fit for ${symbol ?? "this product"} (${overall}/100) — exploratory only; verify coverage/hours or prefer a higher-scoring peer.`;

  const verdict = dataBottleneck.hit
    ? zh
      ? `数据可得性是瓶颈。${baseVerdict} 在获得实盘 TCA / 拒单 / 压力窗样本前，请将 ${overall}/100（${bandLabel}）仅视为相对该品种的代理分，不作生产定论。`
      : `Data availability is the bottleneck. ${baseVerdict} Treat ${overall}/100 (${bandLabel}) as a product-relative proxy only — not a production call — until live TCA / rejects / stress-window samples exist.`
    : baseVerdict;

  steps.push({
    id: "verdict",
    index: 11,
    title: zh ? "结论与方法论下一步" : "Verdict & methodology next steps",
    action: zh
      ? "给出相对该品种的红黄绿代理评分与可执行下一步（LP UAT → 历史回测 → 影子行情 → 小额实盘 → 上线）；若数据不足则明确点出瓶颈。"
      : "Issue product-relative red/yellow/green proxy score and next steps (LP UAT → backtest → live shadow → small live → go-live); name the bottleneck when data is insufficient.",
    result: verdict,
    details: zh
      ? [
          ...(dataBottleneck.hit
            ? [`数据可得性瓶颈：${dataBottleneck.gaps[0]}`]
            : []),
          `品种 ${symbol ?? "—"} 代理分：${overall}/100（${bandLabel}）`,
          ...subjectScores.slice(0, 5).map(
            (s) => `${s.name}: ${s.score}/100 · ${scoreBandLabel(s.band, locale)}`,
          ),
          "下一步 1：LP UAT（新连接）或复用已有会话（已接入 LP）",
          "下一步 2：历史回测价差/跳价/稳定性（不作延迟/Last Look 证明）",
          "下一步 3：生产行情影子 — 延迟、断流、跨 LP 对比",
          "下一步 4：小额实盘 Fill/Slippage/Last Look + 上线监控",
        ]
      : [
          ...(dataBottleneck.hit
            ? [`Data-availability bottleneck: ${dataBottleneck.gaps[0]}`]
            : []),
          `Product ${symbol ?? "—"} proxy score: ${overall}/100 (${bandLabel})`,
          ...subjectScores.slice(0, 5).map(
            (s) => `${s.name}: ${s.score}/100 · ${scoreBandLabel(s.band, locale)}`,
          ),
          "Next 1: LP UAT (new connect) or reuse live session (LP already on)",
          "Next 2: Historical spread/jump/stability backtest (not latency/last-look proof)",
          "Next 3: Production MD shadow — latency, gaps, cross-LP compare",
          "Next 4: Small live fill/slippage/last look + go-live monitors",
        ],
    status: dataBottleneck.hit || overallBand === "red" ? "warn" : "done",
    pros: overallBand !== "red" ? [zh ? "值得进入 PoC 预算" : "Worth a PoC budget"] : [],
    cons: [
      ...(dataBottleneck.hit
        ? [
            zh
              ? "数据可得性是瓶颈 — 不可仅凭代理分加大生产流量"
              : "Data availability is the bottleneck — do not ramp production on proxy score alone",
          ]
        : []),
      ...(overallBand === "red"
        ? [zh ? "红色偏弱 — 不宜直接加大生产流量" : "Red / weak — do not ramp production flow yet"]
        : []),
    ],
  });

  const chartSubjects = subjectScores.slice(0, 8);
  const enrichedSteps = applyUnavailableStepSkips(
    enrichQualitySteps({
      locale,
      steps,
      subjects: chartSubjects,
      lps: subjects.slice(0, 8),
      symbol,
      session,
      liveApi,
    }),
    liveApi,
    locale,
  );
  const apiPrefetch = liveApi
    ? buildApiPrefetchInventory(liveApi, locale)
    : undefined;

  const lpCards = buildQualityLpCards({
    locale,
    product: symbol,
    lps: subjects,
    rankings: relatedRankings ?? rankings,
    scores: subjectScores.map((s) => ({
      slug: s.slug,
      score: s.score,
      band: s.band,
      bandLabel: scoreBandLabel(s.band, locale),
      offersProduct: s.offersProduct,
    })),
    liveBySlug,
    scoreKey,
  });

  const offersBySlug = Object.fromEntries(
    subjectScores.map((s) => [s.slug, s.offersProduct]),
  );
  const metricsScorecard = buildQualityMetricsScorecard({
    locale,
    product: symbol,
    session,
    scoreKey,
    lps: subjects,
    offersBySlug,
    liveApi,
  });

  const quotingStrategy =
    mode === "product" && symbol
      ? attachQuoteApis(
          enrichQuotingLegsColumns(
            buildQuotingStrategy({
              locale,
              product: symbol,
              subjects: subjectScores,
              lps: subjects,
            }),
            subjects,
            metricsScorecard,
            ctx.assetClass,
            locale,
          ),
          liveApi,
          { lps: subjects, assetClass: ctx.assetClass },
        )
      : undefined;

  const prioritySlugs = new Set(
    (quotingStrategy?.legs ?? [])
      .filter((l) => (quotingStrategy?.mode === "single" ? l.rank === 1 : l.weightPct > 0))
      .slice(0, quotingStrategy?.mode === "single" ? 1 : 5)
      .map((l) => l.slug),
  );
  const integrationLps =
    mode === "product" && quotingStrategy
      ? subjects.filter((s) => prioritySlugs.has(s.slug))
      : mode === "lp" && primary
        ? [primary]
        : [];
  const integrationFeasibility =
    integrationLps.length > 0
      ? buildIntegrationFeasibility({
          locale,
          product: symbol,
          lps: integrationLps,
        })
      : undefined;

  const report: QualityReport = {
    mode,
    subject: mode === "product" ? symbol ?? "—" : primary?.name ?? "—",
    product: symbol,
    locale,
    generatedAt: new Date().toISOString(),
    overallScore: overall,
    overallBand,
    // Keep strategy headline/rationale only in QuotingStrategyPanel — do not repeat in verdict.
    verdict,
    summaryPros,
    summaryCons,
    steps: enrichedSteps,
    subjects: subjectScores,
    lpCards,
    quotingStrategy,
    integrationFeasibility,
    metricsScorecard,
    dataBottleneck,
    liveFindings,
    liveApi,
    apiPrefetch,
    disclaimer: zh
      ? "本报告基于各 LP 仓库实档字段（产品表、定价、成本、延迟、时段、监管）、公开真实 API 行情/探测与检索，不能替代实盘 TCA、牌照法律意见或授信审批。红/黄/绿分为相对该品种的代理适配度。报价模式（权重聚合/级联备援/单一 LP）与接入可行性为建议，须用真实 FIX/成交样本与对方书面商务条款校准。若标明数据可得性是瓶颈或某步标注无法获取，须先补齐实盘样本再下质量定论。"
      : "This report uses each LP’s repository profile fields (products, pricing, cost, latency, hours, regulation), real public market/API probes, and public research. It does not replace live TCA, legal licence opinions, or credit approval. RYG scores are product-relative proxies. Quoting mode (weighted aggregation / cascade / single LP) and integration feasibility are advisory — calibrate with real FIX/fill samples and written commercial terms. When data availability is the bottleneck or a step marks data unavailable, obtain live samples before a quality call.",
  };

  return locale === "zh-TW" ? traditionalizeDeep(report) : report;
}

export function stepDelayMs(index: number, status?: QualityStepStatus): number {
  // Skipped steps finish immediately after a brief flash.
  if (status === "skipped") return delayHint(120);
  // Longer stagger so typing + chart reveal stay readable per step
  return delayHint(900 + index * 220);
}

export function buildPrintableHtml(
  report: QualityReport,
  opts?: { assetOrigin?: string },
): string {
  const zh = isZh(report.locale);
  const when = new Date(report.generatedAt).toLocaleString(dateLocale(report.locale), {
    timeZone: "Asia/Singapore",
  });
  const origin = (opts?.assetOrigin ?? "").replace(/\/$/, "");
  const assetUrl = (path: string) => {
    if (/^https?:\/\//i.test(path)) return path;
    return origin ? `${origin}${path.startsWith("/") ? path : `/${path}`}` : path;
  };
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const candleSvg = (c: QualityChart) => {
    const raw = c.candles ?? [];
    if (!raw.length) {
      return `<p class="chart-note">${esc(c.analysis)}</p>`;
    }
    const maxDraw = 160;
    const step = raw.length > maxDraw ? Math.ceil(raw.length / maxDraw) : 1;
    const drawn =
      step === 1 ? raw : raw.filter((_, i) => i % step === 0 || i === raw.length - 1);
    const padL = 48;
    const padR = 8;
    const padT = 12;
    const padB = 24;
    const w = 640;
    const h = 220;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    let yMin = Infinity;
    let yMax = -Infinity;
    for (const b of drawn) {
      if (b.l < yMin) yMin = b.l;
      if (b.h > yMax) yMax = b.h;
    }
    const yPad = (yMax - yMin) * 0.04 || 1;
    yMin -= yPad;
    yMax += yPad;
    const ySpan = yMax - yMin || 1;
    const slot = plotW / Math.max(drawn.length, 1);
    const bodyW = Math.max(1.2, Math.min(7, slot * 0.6));
    const yScale = (v: number) => padT + ((yMax - v) / ySpan) * plotH;
    const bodies = drawn
      .map((b, i) => {
        const x = padL + slot * i + slot / 2;
        const up = b.c >= b.o;
        const color = up ? "#15803d" : "#b91c1c";
        const yO = yScale(b.o);
        const yC = yScale(b.c);
        const bodyTop = Math.min(yO, yC);
        const bodyH = Math.max(1, Math.abs(yC - yO));
        return `<line x1="${x}" x2="${x}" y1="${yScale(b.h)}" y2="${yScale(b.l)}" stroke="${color}" stroke-width="1"/>
          <rect x="${x - bodyW / 2}" y="${bodyTop}" width="${bodyW}" height="${bodyH}" fill="${color}"/>`;
      })
      .join("");
    const meta = c.candleMeta
      ? `<p class="meta">${esc(c.candleMeta.source)} · ${esc(c.candleMeta.interval)} · ${c.candleMeta.bars} bars${c.candleMeta.from && c.candleMeta.to ? ` · ${esc(c.candleMeta.from)} → ${esc(c.candleMeta.to)}` : ""}</p>`
      : "";
    return `${meta}<svg viewBox="0 0 ${w} ${h}" width="100%" height="220" role="img" aria-label="${esc(c.title)}">${bodies}</svg>`;
  };

  const originBadge = (o?: string) =>
    o
      ? `<span class="origin">${esc(
          o === "live"
            ? zh
              ? "真实拉取"
              : "Live fetch"
            : o === "repo-proxy"
              ? zh
                ? "仓库代理"
                : "Repo proxy"
              : o === "synthetic"
                ? zh
                  ? "合成/代理"
                  : "Synthetic"
                : zh
                  ? "无数据"
                  : "No data",
        )}</span>`
      : "";

  const chartHtml = (s: QualityStep) => {
    const charts = s.charts ?? [];
    if (!charts.length) {
      return `<div class="chart empty"><h4>${zh ? "支撑本步结论的图表" : "Charts supporting this step"}</h4>
        <p class="chart-note">${zh ? "本步无图表：缺少可绘制的真实样本，未捏造数据。" : "No chart: missing plottable samples — nothing invented."}</p></div>`;
    }
    return charts
      .map((c) => {
        const head = `<h4>${esc(c.title)} ${originBadge(c.origin)}</h4>`;
        if (c.kind === "candles") {
          return `<div class="chart">${head}${candleSvg(c)}<p class="chart-note">${esc(c.analysis)}</p></div>`;
        }
        if (c.kind === "empty") {
          return `<div class="chart empty">${head}<p><strong>${zh ? "无数据" : "No data"}:</strong> ${esc(c.emptyReason ?? "")}</p><p class="chart-note">${esc(c.analysis)}</p></div>`;
        }
        if (c.kind === "table") {
          const th = (c.tableHeaders ?? []).map((h) => `<th>${esc(h)}</th>`).join("");
          const tr = (c.tableRows ?? [])
            .map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`)
            .join("");
          return `<div class="chart">${head}<table class="data"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table><p class="chart-note">${esc(c.analysis)}</p></div>`;
        }
        if (c.kind === "line") {
          const pts = c.linePoints ?? [];
          if (!pts.length) {
            return `<div class="chart empty">${head}<p class="chart-note">${esc(c.analysis)}</p></div>`;
          }
          const maxDraw = 120;
          const step = pts.length > maxDraw ? Math.ceil(pts.length / maxDraw) : 1;
          const drawn =
            step === 1 ? pts : pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
          let yMin = Infinity;
          let yMax = -Infinity;
          for (const p of drawn) {
            if (p.v < yMin) yMin = p.v;
            if (p.v > yMax) yMax = p.v;
          }
          const pad = (yMax - yMin) * 0.06 || 1;
          yMin -= pad;
          yMax += pad;
          const span = yMax - yMin || 1;
          const w = 640;
          const h = 180;
          const path = drawn
            .map((p, i) => {
              const x = 40 + ((w - 52) * i) / Math.max(drawn.length - 1, 1);
              const y = 12 + ((yMax - p.v) / span) * (h - 36);
              return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ");
          return `<div class="chart">${head}<svg viewBox="0 0 ${w} ${h}" width="100%" height="180"><path d="${path}" fill="none" stroke="#1d4ed8" stroke-width="2"/></svg><p class="chart-note">${esc(c.analysis)}</p></div>`;
        }
        if (!c.series.length) {
          return `<div class="chart empty">${head}<p class="chart-note">${esc(c.analysis)}</p></div>`;
        }
        const max = Math.max(100, ...c.series.map((x) => x.value), 1);
        const bars = c.series
          .map((x) => {
            const pct = Math.max(2, Math.round((100 * x.value) / max));
            const color =
              x.band === "green" || x.value >= 85
                ? "#15803d"
                : x.band === "yellow" || x.value >= 65
                  ? "#c2410c"
                  : x.band === "red"
                    ? "#b91c1c"
                    : "#1d4ed8";
            return `<div class="bar-row"><span class="bar-label">${esc(x.label)}</span>
              <span class="bar-track"><span class="bar-fill" style="width:${pct}%;background:${color}"></span></span>
              <span class="bar-val">${x.value}${esc(c.unit ?? "")}</span></div>`;
          })
          .join("");
        return `<div class="chart">${head}${bars}<p class="chart-note">${esc(c.analysis)}</p></div>`;
      })
      .join("");
  };

  const sourcesHtml = (s: QualityStep) => {
    const list = s.dataSources ?? [];
    if (!list.length) return "";
    return `<div class="sources"><h4>${zh ? "数据来源" : "Data sources"}</h4><ul>${list
      .map((ds) => {
        const avail = ds.available
          ? zh
            ? "可获取"
            : "Available"
          : zh
            ? "无法免费获取"
            : "Not free here";
        const link = ds.url
          ? ` · <a href="${esc(ds.url)}">${esc(ds.url)}</a>`
          : "";
        const how =
          !ds.available && ds.howToGet
            ? `<br/><em>${zh ? "如何获取" : "How to get"}:</em> ${esc(ds.howToGet)}`
            : "";
        const note = ds.note ? ` — ${esc(ds.note)}` : "";
        return `<li><strong>${esc(ds.name)}</strong> [${esc(avail)}]${note}${link}${how}</li>`;
      })
      .join("")}</ul></div>`;
  };

  const prefetchHtml = report.apiPrefetch
    ? `<section class="step"><h3>${zh ? "API 预取清单" : "API prefetch inventory"}</h3>
      <p>${esc(report.apiPrefetch.summaryLine)}</p>
      <p><strong>${zh ? "开放" : "Open"} (${report.apiPrefetch.open.length})</strong>: ${esc(
        report.apiPrefetch.open.map((i) => i.name).join(zh ? "、" : ", ") || "—",
      )}</p>
      <p><strong>${zh ? "不开放/失败" : "Closed/failed"} (${report.apiPrefetch.closed.length})</strong>: ${esc(
        report.apiPrefetch.closed.map((i) => i.name).join(zh ? "、" : ", ") || "—",
      )}</p>
      <p><strong>${zh ? "需购买/商务" : "Paid/commercial"} (${report.apiPrefetch.paid.length})</strong>: ${esc(
        report.apiPrefetch.paid.map((i) => i.name).join(zh ? "、" : ", ") || "—",
      )}</p></section>`
    : "";

  const stepsHtml = report.steps
    .map(
      (s) => `
      <section class="step">
        <h3>${s.index}. ${esc(s.title)} <span class="badge">${esc(
          s.status === "skipped"
            ? zh
              ? "已跳过"
              : "skipped"
            : s.status,
        )}</span></h3>
        ${
          s.status === "skipped"
            ? `<p><strong>${zh ? "跳过原因" : "Skip reason"}:</strong> ${esc(s.skipReason || s.result)}</p>`
            : `<p><strong>${zh ? "动作" : "Action"}:</strong> ${esc(s.action)}</p>
        <p><strong>${zh ? "结果" : "Result"}:</strong> ${esc(s.result)}</p>`
        }
        ${
          s.analysis
            ? `<p><strong>${zh ? "分析" : "Analysis"}:</strong> ${esc(s.analysis)}</p>`
            : ""
        }
        <ul>${s.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
        ${chartHtml(s)}
        ${sourcesHtml(s)}
        <div class="pc">
          <div><h4>${zh ? "优势" : "Pros"}</h4><ul>${s.pros.map((p) => `<li>${esc(p)}</li>`).join("") || `<li>—</li>`}</ul></div>
          <div><h4>${zh ? "局限" : "Cons"}</h4><ul>${s.cons.map((c) => `<li>${esc(c)}</li>`).join("") || `<li>—</li>`}</ul></div>
        </div>
      </section>`,
    )
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="${report.locale}">
<head>
<meta charset="utf-8"/>
<title>LP Quality Research — ${esc(report.subject)}</title>
<style>
  @page { margin: 16mm; }
  body { font-family: "Source Serif 4", Georgia, "Noto Serif SC", serif; color: #0b1f33; line-height: 1.45; }
  h1 { font-size: 28px; margin: 0 0 6px; }
  h2 { font-size: 18px; margin-top: 22px; border-bottom: 1px solid #c5d0db; padding-bottom: 4px; }
  h3 { font-size: 15px; margin-bottom: 6px; }
  h4 { font-size: 13px; margin: 0 0 4px; color: #0f766e; }
  .meta { color: #5a6b7c; font-size: 12px; }
  .verdict { background: #f4f7fa; border: 1px solid #c5d0db; padding: 12px 14px; border-radius: 8px; }
  .bottleneck { background: #fff7ed; border: 1px solid #f0b27a; padding: 12px 14px; border-radius: 8px; margin: 12px 0; }
  .bottleneck strong { color: #b45309; }
  .score { font-size: 22px; font-weight: 700; }
  .score.green { color: #15803d; }
  .score.yellow { color: #c2410c; }
  .score.red { color: #b91c1c; }
  .chip { display: inline-block; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; margin-left: 6px; }
  .chip.green { background: #dcfce7; color: #15803d; }
  .chip.yellow { background: #ffedd5; color: #c2410c; }
  .chip.red { background: #fee2e2; color: #b91c1c; }
  .pc { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .pc div { background: #f8fafc; border-radius: 6px; padding: 8px 10px; }
  .step { break-inside: avoid; margin: 14px 0; padding-bottom: 10px; border-bottom: 1px dashed #d7e0ea; }
  .badge { font-size: 11px; color: #0f766e; font-weight: 600; text-transform: uppercase; }
  .chart { margin: 10px 0; padding: 8px 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
  .chart-note { font-size: 12px; color: #5a6b7c; margin: 8px 0 0; }
  .chart.empty { border-style: dashed; border-color: #fecaca; background: #fff1f2; }
  .origin { display:inline-block; margin-left:8px; font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:.04em; color:#0f766e; background:#ecfeff; border:1px solid #a5f3fc; border-radius:999px; padding:1px 8px; vertical-align:middle; }
  table.data { width:100%; border-collapse:collapse; font-size:12px; margin-top:6px; }
  table.data th, table.data td { border-bottom:1px solid #e2e8f0; padding:6px 8px; text-align:left; }
  table.data th { color:#64748b; font-size:10px; text-transform:uppercase; letter-spacing:.04em; }
  .bar-row { display: flex; align-items: center; gap: 8px; margin: 4px 0; font-size: 12px; }
  .bar-label { width: 96px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar-track { flex: 1; height: 12px; background: #e8eef4; border-radius: 3px; overflow: hidden; }
  .bar-fill { display: block; height: 100%; border-radius: 3px; }
  .bar-val { width: 52px; font-family: ui-monospace, monospace; font-size: 11px; }
  .sources { margin: 10px 0; font-size: 12px; }
  .sources a { color: #0f766e; word-break: break-all; }
  ul { margin: 6px 0 0 18px; padding: 0; }
  li { margin: 2px 0; font-size: 13px; }
  ul.subjects { list-style: none; margin-left: 0; }
  ul.subjects li { display: flex; align-items: center; gap: 8px; margin: 6px 0; flex-wrap: wrap; }
  .logo { width: 28px; height: 28px; object-fit: contain; border: 1px solid #c5d0db; border-radius: 6px; background: #fff; padding: 1px; }
  .disclaimer { font-size: 11px; color: #5a6b7c; margin-top: 24px; }
  @media print { .no-print { display: none; } a { color: inherit; text-decoration: none; } }
</style>
</head>
<body>
  <button class="no-print" onclick="window.print()" style="margin-bottom:12px;padding:8px 12px;">${zh ? "打印 / 另存为 PDF" : "Print / Save as PDF"}</button>
  <h1>LP Scanner — ${zh ? "流动性质量研究报告" : "Liquidity Quality Research Report"}</h1>
  <p class="meta">${zh ? "对象" : "Subject"}: <strong>${esc(report.subject)}</strong>
    ${report.product ? ` · ${zh ? "品种" : "Product"}: ${esc(report.product)}` : ""}
    · ${zh ? "模式" : "Mode"}: ${report.mode}
    · ${when} (SGT)</p>
  <p class="score ${report.overallBand}">${zh ? "品种适配代理分" : "Product-fit proxy score"}: ${report.overallScore}/100
    <span class="chip ${report.overallBand}">${esc(scoreBandLabel(report.overallBand, report.locale))}</span></p>
  <p class="meta">${zh ? "阈值" : "Bands"}: ${zh ? "绿 ≥85 · 黄 65–84 · 红 &lt;65（相对该品种）" : "Green ≥85 · Yellow 65–84 · Red &lt;65 (product-relative)"}</p>
  ${
    report.dataBottleneck.hit
      ? `<div class="bottleneck"><strong>${zh ? "数据可得性是瓶颈" : "Data availability is the bottleneck"}</strong>
      <p>${esc(report.dataBottleneck.message)}</p>
      <ul>${report.dataBottleneck.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>`
      : ""
  }
  <div class="verdict"><strong>${zh ? "结论" : "Verdict"}:</strong> ${esc(report.verdict)}</div>

  <h2>${zh ? "总览优势 / 局限" : "Summary pros / cons"}</h2>
  <div class="pc">
    <div><h4>${zh ? "优势" : "Pros"}</h4><ul>${report.summaryPros.map((p) => `<li>${esc(p)}</li>`).join("") || "<li>—</li>"}</ul></div>
    <div><h4>${zh ? "局限" : "Cons"}</h4><ul>${report.summaryCons.map((c) => `<li>${esc(c)}</li>`).join("") || "<li>—</li>"}</ul></div>
  </div>

  ${
    report.liveFindings.length
      ? `<h2>${zh ? "仓库 / 公开实据" : "Repository / public evidence"}</h2>
      <ul>${report.liveFindings.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`
      : ""
  }

  <h2>${zh ? "对照对象（按品种着色）" : "Subjects compared (coloured by product fit)"}</h2>
  <ul class="subjects">${report.subjects
    .map((s) => {
      const src = assetUrl(s.logoUrl || `/logos/${s.slug}.png`);
      return `<li><img class="logo" src="${esc(src)}" alt="" width="28" height="28"/> <strong>${esc(s.name)}</strong>
        <span class="chip ${s.band}">${s.score}/100 · ${esc(scoreBandLabel(s.band, report.locale))}</span>
        ${s.offersProduct ? (zh ? " · 显式覆盖" : " · covers product") : (zh ? " · 覆盖弱" : " · weak coverage")}
        ${s.usedByVantage ? (zh ? " · Vantage在用" : " · Vantage-used") : ""}
        ${s.reason ? ` <span class="meta">— ${esc(s.reason)}</span>` : ""}</li>`;
    })
    .join("")}</ul>

  ${
    report.metricsScorecard
      ? `<h2>${zh ? "量化指标 / 评分卡" : "Quantitative metrics / scorecard"}</h2>
      <p class="meta">${esc(report.metricsScorecard.subtitle)}</p>
      <p class="score ${report.metricsScorecard.weightedBand}">${zh ? "加权评分卡" : "Weighted scorecard"}: ${report.metricsScorecard.weightedScore}/100</p>
      <ul>${report.metricsScorecard.dimensions
        .map(
          (d) =>
            `<li><strong>${esc(d.name)}</strong> (${d.measured ? `${d.weightPct}%` : zh ? "缺口·不计权" : "gap·unweighted"}) · ${d.score == null ? (zh ? "无数据" : "no data") : `${d.score}/100`} · ${esc(d.note)}</li>`,
        )
        .join("")}</ul>
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:10px">
        <thead><tr>
          <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "指标" : "Metric"}</th>
          <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "状态" : "Status"}</th>
          <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "数值" : "Value"}</th>
          <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "说明" : "Evidence"}</th>
        </tr></thead>
        <tbody>${report.metricsScorecard.metrics
          .map(
            (m) => `<tr>
            <td style="padding:4px;border-bottom:1px solid #e8eef4"><strong>${esc(m.name)}</strong><br/><span class="meta">${esc(m.what)}</span></td>
            <td style="padding:4px;border-bottom:1px solid #e8eef4">${m.status === "proxy" ? (zh ? "代理分" : "Proxy") : zh ? "需实盘" : "Needs live"}</td>
            <td style="padding:4px;border-bottom:1px solid #e8eef4">${esc(m.valueLabel)}</td>
            <td style="padding:4px;border-bottom:1px solid #e8eef4">${esc(m.evidence)}${m.howToGet ? `<br/><em>${zh ? "如何获取" : "How to get"}:</em> ${esc(m.howToGet)}` : ""}${(m.links?.length ?? 0) ? `<br/><em>${zh ? "真实数据链接" : "Real data links"}:</em><ul>${m.links.map((l) => `<li><a href="${esc(l.url)}">${esc(l.label)}</a> <span class="meta">${esc(l.url)}</span></li>`).join("")}</ul>` : ""}</td>
          </tr>`,
          )
          .join("")}</tbody>
      </table>`
      : ""
  }

  ${
    report.quotingStrategy
      ? `<h2>${zh ? "优先 LP 与报价模式" : "Priority LPs & quoting mode"}</h2>
      <div class="verdict">
        <p><strong>${esc(report.quotingStrategy.headline)}</strong></p>
        <p>${esc(report.quotingStrategy.modeLabel)} — ${esc(report.quotingStrategy.rationale)}</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:8px">
          <thead><tr>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">#</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "LP" : "LP"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "角色" : "Role"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "权重" : "Weight"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "适配分" : "Score"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "开市·休市" : "Open / closed"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "API 可连接" : "API connect"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "量化指标" : "Metrics"}</th>
            <th style="text-align:left;border-bottom:1px solid #c5d0db;padding:4px">${zh ? "费用 / 商务" : "Fees / BD"}</th>
          </tr></thead>
          <tbody>${report.quotingStrategy.legs
            .map((l) => {
              const apiLabel =
                l.apiConnect === "yes"
                  ? zh
                    ? `是${l.apiProtocols ? `（${esc(l.apiProtocols)}）` : ""}`
                    : `Yes${l.apiProtocols ? ` (${esc(l.apiProtocols)})` : ""}`
                  : l.apiConnect === "no"
                    ? zh
                      ? "否"
                      : "No"
                    : zh
                      ? "待确认"
                      : "Unknown";
              const metricsLabel =
                l.metricsScore != null
                  ? `${l.metricsScore}/100${l.metricsDetail ? ` · ${esc(l.metricsDetail)}` : ""}`
                  : "—";
              const hoursLabel =
                l.hoursOpen || l.hoursClosed
                  ? `${esc(l.hoursOpen ?? "—")}<br/><span class="meta">${zh ? "休市" : "Closed"}: ${esc(l.hoursClosed ?? "—")}</span>`
                  : "—";
              const integ = report.integrationFeasibility?.profiles.find((p) => p.slug === l.slug);
              const feeBd = integ
                ? `${esc(integ.fees.howCalculated)}<br/>${esc(integ.contact.note)}`
                : "—";
              return `<tr>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${l.rank}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${esc(l.name)}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${esc(l.role)}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${l.weightPct}%</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${l.score}/100</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${hoursLabel}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${apiLabel}${l.apiDocsUrl ? `<br/><a href="${esc(l.apiDocsUrl)}">${esc(l.apiDocsUrl)}</a>` : ""}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${metricsLabel}</td>
              <td style="padding:4px;border-bottom:1px solid #e8eef4">${feeBd}</td>
            </tr>`;
            })
            .join("")}</tbody>
        </table>
        ${
          report.integrationFeasibility?.overallNote
            ? `<p class="meta">${esc(report.integrationFeasibility.overallNote)}</p>`
            : ""
        }
        <ul>${report.quotingStrategy.howToApply.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        ${
          report.quotingStrategy.referenceQuote || (report.quotingStrategy.quoteApis?.length ?? 0) > 0
            ? `<h3 style="margin-top:14px">${zh ? "参考价格 · 可复制报价 API" : "Reference price · copy-paste quote APIs"}</h3>
        ${
          report.quotingStrategy.referenceQuote
            ? `<p><strong>${esc(report.quotingStrategy.referenceQuote.symbol)}</strong>
                ${report.quotingStrategy.referenceQuote.mid != null ? ` mid=<code>${report.quotingStrategy.referenceQuote.mid}</code>` : ""}
                ${
                  report.quotingStrategy.referenceQuote.bid != null &&
                  report.quotingStrategy.referenceQuote.ask != null
                    ? ` bbo=<code>${report.quotingStrategy.referenceQuote.bid}/${report.quotingStrategy.referenceQuote.ask}</code>`
                    : ""
                }
                ${
                  report.quotingStrategy.referenceQuote.spreadBps != null
                    ? ` spread=<code>${report.quotingStrategy.referenceQuote.spreadBps.toFixed(2)}bps</code>`
                    : ""
                }
                · ${esc(report.quotingStrategy.referenceQuote.source)}
                @ ${esc(report.quotingStrategy.referenceQuote.asOf)}</p>`
            : ""
        }
        <p class="meta">${zh ? "下列 URL 可直接粘贴到浏览器或 curl 拉取公开报价（非 LP 可成交盘口）：" : "Paste these URLs into a browser or curl to re-fetch the public quote (not LP executable books):"}</p>
        <ul>${(report.quotingStrategy.quoteApis ?? [])
          .map(
            (q) =>
              `<li><strong>${esc(q.label)}</strong>${q.priceNote ? ` · <code>${esc(q.priceNote)}</code>` : ""}<br/><code style="word-break:break-all;user-select:all">${esc(q.url)}</code></li>`,
          )
          .join("")}</ul>`
            : ""
        }
        <p class="meta">${esc(report.quotingStrategy.dataNote)}</p>
      </div>`
      : ""
  }

  ${
    // Avoid a second LP roster when strategy table already embeds fees/BD.
    report.integrationFeasibility && !report.quotingStrategy
      ? `<h2>${esc(report.integrationFeasibility.title)}</h2>
      <p class="meta">${esc(report.integrationFeasibility.subtitle)}</p>
      ${report.integrationFeasibility.profiles
        .map(
          (p) => `<section class="step">
          <h3>${esc(p.name)} <span class="chip ${p.readinessBand}">${p.readinessScore}/100</span></h3>
          <p><strong>${zh ? "可商用接口" : "Commercial API"}:</strong> ${esc(p.api.summary)}</p>
          <p><strong>${zh ? "费用如何计算" : "Fee calculation"}:</strong> ${esc(p.fees.howCalculated)}</p>
          <p><strong>${zh ? "商务合作联系" : "BD / sales contact"}:</strong> ${esc(p.contact.note)}</p>
          ${p.contact.formUrl ? `<p class="meta"><a href="${esc(p.contact.formUrl)}">${esc(p.contact.formUrl)}</a></p>` : ""}
          ${!p.fees.known && p.fees.howToGet ? `<p class="meta"><em>${zh ? "如何获取费率" : "How to get fees"}:</em> ${esc(p.fees.howToGet)}</p>` : ""}
          ${!p.contact.known && p.contact.howToGet ? `<p class="meta"><em>${zh ? "如何获取联系人" : "How to get contact"}:</em> ${esc(p.contact.howToGet)}</p>` : ""}
        </section>`,
        )
        .join("\n")}
      <p class="meta">${esc(report.integrationFeasibility.overallNote)}</p>`
      : ""
  }

  ${
    (() => {
      const strategySlugs = new Set(report.quotingStrategy?.legs.map((l) => l.slug) ?? []);
      const leftover = (report.lpCards ?? []).filter((c) => !strategySlugs.has(c.slug));
      if (!leftover.length) return "";
      return `<h2>${zh ? "其他候选 LP 详情（默认折叠）" : "Other candidate LP details (collapsed)"}</h2>
      <p class="meta">${zh ? "优先名单已在上方策略表；此处仅补充未入选 LP。" : "Priority roster is in the strategy table above; only non-priority LPs appear here."}</p>
      ${leftover
        .map(
          (c) => `<details class="step">
          <summary style="cursor:pointer;font-weight:600">${c.rank != null ? `#${c.rank} ` : ""}${esc(c.name)}
            <span class="chip ${c.band}">${c.score}/100 · ${esc(c.bandLabel)}</span></summary>
          <p>${esc(c.summary)}</p>
          <ul>${c.realData.map((d) => `<li><strong>${esc(d.label)}</strong>: ${esc(d.value)}</li>`).join("")}</ul>
          <div class="pc">
            <div><h4>${zh ? "优势" : "Pros"}</h4><ul>${c.pros.map((p) => `<li>${esc(p)}</li>`).join("") || "<li>—</li>"}</ul></div>
            <div><h4>${zh ? "局限" : "Cons"}</h4><ul>${c.cons.map((x) => `<li>${esc(x)}</li>`).join("") || "<li>—</li>"}</ul></div>
          </div>
        </details>`,
        )
        .join("\n")}`;
    })()
  }

  ${prefetchHtml}

  <h2>${zh ? "分步研究记录" : "Step-by-step research log"}</h2>
  ${stepsHtml}

  <p class="disclaimer">${esc(report.disclaimer)}</p>
  <script>window.addEventListener('load',()=>{ /* ready for print */ });</script>
</body>
</html>`;

  return report.locale === "zh-TW" ? toTraditionalChinese(html) : html;
}
