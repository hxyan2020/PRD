import { isZh } from "@/lib/i18n/locale";
import type {
  QualityChart,
  QualityDataSource,
  QualityStep,
  QualitySubjectScore,
} from "@/lib/quality-research";
import {
  liveAttemptToDataSource,
  marketSummaryLine,
  type QualityLiveApiBundle,
} from "@/lib/quality-live-apis";
import type { Locale, LpRecord } from "@/lib/types";

function historyCandleChart(
  live: QualityLiveApiBundle | undefined,
  locale: Locale,
  id = "history-kline",
): QualityChart | null {
  const c = live?.candles;
  if (!c?.bars?.length) return null;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const s = c.stats;
  return {
    id,
    title: tw
      ? `${c.symbol} 歷史日 K（${c.source}）`
      : zh
        ? `${c.symbol} 历史日 K（${c.source}）`
        : `${c.symbol} historical daily K-line (${c.source})`,
    kind: "candles",
    series: [],
    candles: c.bars,
    candleMeta: {
      source: c.source,
      sourceUrl: c.sourceUrl,
      interval: c.interval,
      note: c.note,
      bars: s?.bars ?? c.bars.length,
      from: s?.from,
      to: s?.to,
    },
    analysis: s
      ? tw
        ? `報價質量分析納入 ${s.bars} 根日 K（${s.from}→${s.to}），區間收益 ${s.returnPct.toFixed(2)}%，高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}。用於波動/跳躍背景，非 LP FIX 盤口。`
        : zh
          ? `报价质量分析纳入 ${s.bars} 根日 K（${s.from}→${s.to}），区间收益 ${s.returnPct.toFixed(2)}%，高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}。用于波动/跳跃背景，非 LP FIX 盘口。`
          : `Quoting-quality analysis includes ${s.bars} daily candles (${s.from}→${s.to}), return ${s.returnPct.toFixed(2)}%, range ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}. Volatility context — not LP FIX book.`
      : tw
        ? "已載入歷史 K 線作為報價質量背景。"
        : zh
          ? "已载入历史 K 线作为报价质量背景。"
          : "Historical K-line loaded as quoting-quality context.",
  };
}

const LATENCY_SCORE: Record<string, number> = {
  "ultra-low": 92,
  low: 74,
  medium: 48,
};

function src(
  id: string,
  name: string,
  available: boolean,
  opts?: { url?: string; howToGet?: string; note?: string },
): QualityDataSource {
  return { id, name, available, ...opts };
}

function commonAvailable(locale: Locale): QualityDataSource[] {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  return [
    src(
      "repo",
      tw ? "本應用 LP倉庫" : zh ? "本应用 LP仓库" : "In-app LP Repository",
      true,
      {
        url: "/repository",
        note: tw
          ? "已標註產品表、成本檔、延遲檔、監管標籤"
          : zh
            ? "已标注产品表、成本档、延迟档、监管标签"
            : "Product lists, cost/latency tiers, regulation tags",
      },
    ),
    src(
      "kb",
      tw ? "本應用知識庫" : zh ? "本应用知识库" : "In-app Knowledge Base",
      true,
      {
        url: "/knowledge",
        note: tw
          ? "優勢 / 局限 / 最適區域文字摘要"
          : zh
            ? "优势 / 局限 / 最优区域文字摘要"
            : "Strengths / weaknesses / optimal-region notes",
      },
    ),
  ];
}

function publicRegs(locale: Locale): QualityDataSource[] {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  return [
    src("fca", "FCA Register", false, {
      url: "https://register.fca.org.uk/",
      note: tw
        ? "無免費機器可讀 API；僅有公開網頁搜尋"
        : zh
          ? "无免费机器可读 API；仅有公开网页搜索"
          : "No free machine-readable API — public web search only",
      howToGet: tw
        ? "在 FCA Register 網頁以簽約實體名搜尋；無法在本步自動核對。"
        : zh
          ? "在 FCA Register 网页以签约实体名搜索；无法在本步自动核对。"
          : "Search the contracting entity on the FCA Register website; this step cannot auto-verify.",
    }),
    src("asic", "ASIC Connect", false, {
      url: "https://asic.gov.au/",
      note: tw ? "無免費機器可讀 API" : zh ? "无免费机器可读 API" : "No free machine-readable API",
      howToGet: tw
        ? "在 ASIC Connect 網頁核對澳洲牌照實體。"
        : zh
          ? "在 ASIC Connect 网页核对澳洲牌照实体。"
          : "Verify the AU licence entity on ASIC Connect in a browser.",
    }),
  ];
}

function bar(
  id: string,
  title: string,
  series: QualityChart["series"],
  analysis: string,
  unit = "/100",
): QualityChart {
  return { id, kind: "bar", title, series, analysis, unit };
}

function pickAttempts(live: QualityLiveApiBundle | undefined, ids: string[]) {
  if (!live) return [];
  return live.attempts.filter((a) => ids.includes(a.id) || ids.some((id) => a.id.startsWith(id)));
}

function sourcesFromAttempts(
  live: QualityLiveApiBundle | undefined,
  ids: string[],
): QualityDataSource[] {
  return pickAttempts(live, ids).map(liveAttemptToDataSource);
}

function allLiveSources(live: QualityLiveApiBundle | undefined): QualityDataSource[] {
  if (!live) return [];
  // Dedupe by id, prefer first
  const seen = new Set<string>();
  const out: QualityDataSource[] = [];
  for (const a of live.attempts) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    out.push(liveAttemptToDataSource(a));
  }
  return out;
}

function liveMarketDetail(live: QualityLiveApiBundle | undefined, locale: Locale): string[] {
  const line = marketSummaryLine(live?.market, locale);
  const out: string[] = [];
  if (line) out.push(line);
  if (live?.bookDepth) {
    const zh = isZh(locale);
    out.push(
      zh
        ? `公开 L1 深度 (${live.bookDepth.source}): bidSz=${live.bookDepth.bidSize ?? "—"} askSz=${live.bookDepth.askSize ?? "—"}`
        : `Public L1 depth (${live.bookDepth.source}): bidSz=${live.bookDepth.bidSize ?? "—"} askSz=${live.bookDepth.askSize ?? "—"}`,
    );
  }
  if (live?.productWiki) {
    out.push(`Wikipedia: ${live.productWiki.title} — ${live.productWiki.extract.slice(0, 140)}…`);
  }
  return out;
}

function availabilitySeries(live: QualityLiveApiBundle | undefined, locale: Locale) {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const groups: { label: string; ok: boolean }[] = [
    {
      label: tw ? "倉庫" : zh ? "仓库" : "Repo",
      ok: true,
    },
    {
      label: tw ? "知識庫" : zh ? "知识库" : "KB",
      ok: true,
    },
    {
      label: tw ? "公開行情" : zh ? "公开行情" : "Public tick",
      ok: Boolean(live?.market),
    },
    {
      label: tw ? "公開盤口" : zh ? "公开盘口" : "Public book",
      ok: Boolean(live?.bookDepth),
    },
    {
      label: "LP FIX",
      ok: false,
    },
    {
      label: "TCA",
      ok: false,
    },
    {
      label: tw ? "拒單" : zh ? "拒单" : "Rejects",
      ok: false,
    },
    {
      label: tw ? "壓力窗" : zh ? "压力窗" : "Stress",
      ok: false,
    },
  ];
  return groups.map((g) => ({ label: g.label, value: g.ok ? 100 : 0 }));
}

export function enrichQualitySteps(args: {
  locale: Locale;
  steps: QualityStep[];
  subjects: QualitySubjectScore[];
  lps: LpRecord[];
  symbol?: string;
  session: string;
  liveApi?: QualityLiveApiBundle;
}): QualityStep[] {
  const { locale, steps, subjects, lps, symbol, session, liveApi } = args;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const avail = commonAvailable(locale);
  const regs = publicRegs(locale);
  const liveFacts = liveMarketDetail(liveApi, locale);
  const mktLine = marketSummaryLine(liveApi?.market, locale);

  const scoreSeries = subjects.map((s) => ({
    label: s.name,
    value: s.score,
    band: s.band,
  }));

  const pricingSeries = lps.slice(0, 5).map((lp) => ({
    label: lp.name,
    value: Math.round(lp.pricingQuality * 20),
  }));

  const latencySeries = lps.slice(0, 5).map((lp) => ({
    label: lp.name,
    value: LATENCY_SCORE[lp.latencyProfile] ?? 50,
  }));

  const sessionSeries = lps.slice(0, 5).map((lp) => {
    const fit =
      session === "24/7"
        ? lp.hours === "24/7" || lp.hours === "mixed"
        : session === "24/5"
          ? lp.hours === "24/5" || lp.hours === "mixed"
          : true;
    return { label: lp.name, value: fit ? 100 : 28 };
  });

  const webSeries =
    liveApi?.websiteProbes.map((p) => ({
      label: p.name.slice(0, 14),
      value: p.ok && p.ttfbMs != null ? Math.max(5, Math.min(100, Math.round(1000 / Math.max(p.ttfbMs, 10)))) : 0,
    })) ?? [];

  const marketIds = [
    "coinbase-ticker",
    "coinbase-book",
    "coinbase-spot",
    "frankfurter",
    "er-api",
    "coingecko",
    "market-tick",
    "fx-bbo",
    "wikipedia",
    "history-candles",
  ];
  const privateIds = ["lp-fix", "lp-tca", "lp-lastlook", "lp-stress"];
  const webIds = ["web-"];
  const kline = historyCandleChart(liveApi, locale);
  const histDetail =
    liveApi?.candles?.stats != null
      ? tw
        ? `歷史日 K：${liveApi.candles.stats.bars} 根（${liveApi.candles.stats.from}→${liveApi.candles.stats.to}）· ${liveApi.candles.source}`
        : zh
          ? `历史日 K：${liveApi.candles.stats.bars} 根（${liveApi.candles.stats.from}→${liveApi.candles.stats.to}）· ${liveApi.candles.source}`
          : `Historical daily K-line: ${liveApi.candles.stats.bars} bars (${liveApi.candles.stats.from}→${liveApi.candles.stats.to}) · ${liveApi.candles.source}`
      : liveApi?.attempts.find((a) => a.id === "history-candles" && !a.ok)
        ? tw || zh
          ? `无法获取 · 历史 K 线：${liveApi.attempts.find((a) => a.id === "history-candles")?.howToGet ?? ""}`
          : `Unavailable · historical K-line: ${liveApi.attempts.find((a) => a.id === "history-candles")?.howToGet ?? ""}`
        : null;

  const byId: Record<string, Partial<QualityStep>> = {
    scope: {
      analysis: tw
        ? `本步用倉庫標籤界定 ${symbol ?? "標的"} 候選集，並拉取公開行情/歷史 K 線/百科作基準。${mktLine ? ` ${mktLine}` : " 公開行情本次未能取得（見資料來源）。"}${liveApi?.candles?.stats ? ` 已納入 ${liveApi.candles.stats.bars} 根日 K。` : ""}`
        : zh
          ? `本步用仓库标签界定 ${symbol ?? "标的"} 候选集，并拉取公开行情/历史 K 线/百科作基准。${mktLine ? ` ${mktLine}` : " 公开行情本次未能取得（见数据来源）。"}${liveApi?.candles?.stats ? ` 已纳入 ${liveApi.candles.stats.bars} 根日 K。` : ""}`
          : `This step scopes ${symbol ?? "the product"} from repository tags and pulls a public market/history K-line/wiki baseline.${mktLine ? ` ${mktLine}` : " Public market tick was unavailable this run (see data sources)."}${liveApi?.candles?.stats ? ` Loaded ${liveApi.candles.stats.bars} daily candles.` : ""}`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, [...marketIds, "wikipedia"]),
      ],
      details: [
        ...(steps.find((s) => s.id === "scope")?.details ?? []),
        ...liveFacts,
        ...(histDetail ? [histDetail] : []),
      ],
      charts: [
        ...(kline ? [kline] : []),
        bar(
          "scope-scores",
          tw ? "候選代理適配分" : zh ? "候选代理适配分" : "Candidate proxy fit scores",
          scoreSeries,
          tw
            ? "分數來自倉庫能力提示 + 定價/時段/覆蓋啟發式；公開行情/K 線僅作市況基準，非 LP TCA。"
            : zh
              ? "分数来自仓库能力提示 + 定价/时段/覆盖启发式；公开行情/K 线仅作市况基准，非 LP TCA。"
              : "Scores from repository heuristics; public tick/K-line is market context only — not LP TCA.",
        ),
      ],
    },
    data: {
      analysis: tw
        ? `開測先自動預取 API：公開行情/盤口${liveApi?.market ? "已取得（開放）" : "未取得（不開放或失敗）"}；歷史 K 線${liveApi?.candles ? `已取得 ${liveApi.candles.bars.length} 根（開放）` : "未取得"}；LP FIX/TCA/拒單/壓力窗標為需購買/商務 — 依賴它們的後續步驟會跳過。${mktLine ? ` ${mktLine}` : ""}`
        : zh
          ? `开测先自动预取 API：公开行情/盘口${liveApi?.market ? "已取得（开放）" : "未取得（不开放或失败）"}；历史 K 线${liveApi?.candles ? `已取得 ${liveApi.candles.bars.length} 根（开放）` : "未取得"}；LP FIX/TCA/拒单/压力窗标为需购买/商务 — 依赖它们的后续步骤会跳过。${mktLine ? ` ${mktLine}` : ""}`
          : `Prefetch on start: public tick/book ${liveApi?.market ? "fetched (open)" : "unavailable (closed/failed)"}; historical K-line ${liveApi?.candles ? `${liveApi.candles.bars.length} bars (open)` : "unavailable"}; LP FIX/TCA/rejects/stress marked paid/commercial — dependent later steps are skipped.${mktLine ? ` ${mktLine}` : ""}`,
      dataSources: [...avail, ...regs, ...allLiveSources(liveApi)],
      details: [
        ...(steps.find((s) => s.id === "data")?.details ?? []),
        ...liveFacts,
        ...(histDetail ? [histDetail] : []),
        ...(liveApi?.attempts
          .filter((a) => !a.ok && privateIds.includes(a.id))
          .map((a) =>
            tw || zh
              ? `无法获取 · ${a.name}：${a.howToGet ?? a.error ?? ""}`
              : `Unavailable · ${a.name}: ${a.howToGet ?? a.error ?? ""}`,
          ) ?? []),
      ],
      charts: [
        bar(
          "data-availability",
          tw ? "資料來源可得性（有=100 / 無=0）" : zh ? "数据来源可得性（有=100 / 无=0）" : "Source availability (yes=100 / no=0)",
          [
            ...availabilitySeries(liveApi, locale),
            {
              label: tw ? "歷史K線" : zh ? "历史K线" : "Hist K",
              value: liveApi?.candles?.bars?.length ? 100 : 0,
            },
          ],
          tw
            ? "公開行情/歷史 K 線欄反映本輪真實 fetch；FIX/TCA/拒單/壓力窗必須向 LP/中台索取。"
            : zh
              ? "公开行情/历史 K 线栏反映本轮真实 fetch；FIX/TCA/拒单/压力窗必须向 LP/中台索取。"
              : "Public tick/history K-line bars reflect this run’s real fetches; FIX/TCA/rejects/stress require LP/middle-office access.",
        ),
        ...(kline ? [{ ...kline, id: "data-history-kline" }] : []),
      ],
    },
    coverage: {
      analysis: tw
        ? `對 ${symbol ?? "標的"}：倉庫覆蓋 + 公開 L1 深度（若有）作參考。${liveApi?.bookDepth ? `公開盤口 bidSz=${liveApi.bookDepth.bidSize ?? "—"} askSz=${liveApi.bookDepth.askSize ?? "—"}（${liveApi.bookDepth.source}）。` : "公開可成交盤口本次無法取得。"} LP 自有 FIX 盤口仍不可用。`
        : zh
          ? `对 ${symbol ?? "标的"}：仓库覆盖 + 公开 L1 深度（若有）作参考。${liveApi?.bookDepth ? `公开盘口 bidSz=${liveApi.bookDepth.bidSize ?? "—"} askSz=${liveApi.bookDepth.askSize ?? "—"}（${liveApi.bookDepth.source}）。` : "公开可成交盘口本次无法取得。"} LP 自有 FIX 盘口仍不可用。`
          : `For ${symbol ?? "the product"}: repository coverage + public L1 depth (if any).${liveApi?.bookDepth ? ` Public book bidSz=${liveApi.bookDepth.bidSize ?? "—"} askSz=${liveApi.bookDepth.askSize ?? "—"} (${liveApi.bookDepth.source}).` : " Public executable book unavailable this run."} LP FIX book remains unavailable.`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, ["coinbase-book", "coinbase-ticker", "coinbase-spot", "fx-bbo", "lp-fix", "market-tick"]),
      ],
      details: [...(steps.find((s) => s.id === "coverage")?.details ?? []), ...liveFacts],
      charts: [
        bar(
          "coverage-scores",
          tw ? "可成交代理分（相對品種）" : zh ? "可成交代理分（相对品种）" : "Executable proxy vs product",
          scoreSeries,
          liveApi?.bookDepth
            ? tw
              ? "柱狀為倉庫代理；公開 L1 深度已寫入明細，不能替代 LP FIX 檔位。"
              : zh
                ? "柱状为仓库代理；公开 L1 深度已写入明细，不能替代 LP FIX 档位。"
                : "Bars are repository proxies; public L1 depth is in details — not a substitute for LP FIX levels."
            : tw
              ? "無公開盤口 API 結果；分數僅反映覆蓋啟發式。"
              : zh
                ? "无公开盘口 API 结果；分数仅反映覆盖启发式。"
                : "No public book API result; scores reflect coverage heuristics only.",
        ),
      ],
    },
    cost: {
      analysis: tw
        ? `定價品質×20 為倉庫代理。${liveApi?.market?.spreadBps != null ? `公開參考價差 ${liveApi.market.spreadBps.toFixed(2)} bps（${liveApi.market.source}）— 非 LP 有效成本。` : "公開可成交價差本次無法取得。"}${liveApi?.candles?.stats ? ` 歷史 K 線 ${liveApi.candles.stats.bars} 根已納入報價質量波動背景。` : ""} TCA 仍需實盤成交。`
        : zh
          ? `定价质量×20 为仓库代理。${liveApi?.market?.spreadBps != null ? `公开参考价差 ${liveApi.market.spreadBps.toFixed(2)} bps（${liveApi.market.source}）— 非 LP 有效成本。` : "公开可成交价差本次无法取得。"}${liveApi?.candles?.stats ? ` 历史 K 线 ${liveApi.candles.stats.bars} 根已纳入报价质量波动背景。` : ""} TCA 仍需实盘成交。`
          : `Pricing quality×20 is the repository proxy.${liveApi?.market?.spreadBps != null ? ` Public reference spread ${liveApi.market.spreadBps.toFixed(2)} bps (${liveApi.market.source}) — not LP all-in cost.` : " Public executable spread unavailable this run."}${liveApi?.candles?.stats ? ` ${liveApi.candles.stats.bars} historical candles included for quoting-quality volatility context.` : ""} TCA still needs live fills.`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, [
          "coinbase-ticker",
          "coinbase-spot",
          "frankfurter",
          "er-api",
          "fx-bbo",
          "history-candles",
          "lp-tca",
        ]),
      ],
      details: [
        ...(steps.find((s) => s.id === "cost")?.details ?? []),
        ...(mktLine ? [mktLine] : []),
        ...(histDetail ? [histDetail] : []),
      ],
      charts: [
        ...(kline ? [{ ...kline, id: "cost-history-kline" }] : []),
        bar(
          "pricing",
          tw ? "定價品質代理（×20）" : zh ? "定价质量代理（×20）" : "Pricing-quality proxy (×20)",
          pricingSeries,
          liveApi?.market?.spreadBps != null
            ? tw
              ? `公開價差 ${liveApi.market.spreadBps.toFixed(2)} bps 僅作市況；柱狀是倉庫評級。`
              : zh
                ? `公开价差 ${liveApi.market.spreadBps.toFixed(2)} bps 仅作市况；柱状是仓库评级。`
                : `Public spread ${liveApi.market.spreadBps.toFixed(2)} bps is market context; bars are repository grades.`
            : tw
              ? "較高柱表示倉庫定價評級更好；不能替代成交後成本。"
              : zh
                ? "较高柱表示仓库定价评级更好；不能替代成交后成本。"
                : "Taller bars mean better repository pricing grades — not post-trade cost.",
        ),
      ],
    },
    session: {
      analysis: tw
        ? `品種時段需求 ${session}：匹配=100，不匹配=28。${liveApi?.market ? `公開行情時間戳 ${liveApi.market.asOf}（${liveApi.market.source}）。` : "無公開行情時間戳可交叉驗證。"}`
        : zh
          ? `品种时段需求 ${session}：匹配=100，不匹配=28。${liveApi?.market ? `公开行情时间戳 ${liveApi.market.asOf}（${liveApi.market.source}）。` : "无公开行情时间戳可交叉验证。"}`
          : `Product session need ${session}: fit=100, mismatch=28.${liveApi?.market ? ` Public tick as-of ${liveApi.market.asOf} (${liveApi.market.source}).` : " No public tick timestamp to cross-check."}`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, ["coinbase-ticker", "coinbase-spot", "frankfurter", "er-api", "coingecko"]),
      ],
      details: [
        ...(steps.find((s) => s.id === "session")?.details ?? []),
        ...(liveApi?.market ? [`asOf=${liveApi.market.asOf} · source=${liveApi.market.source}`] : []),
      ],
      charts: [
        bar(
          "session-fit",
          tw ? "時段匹配分數" : zh ? "时段匹配分数" : "Session-fit score",
          sessionSeries,
          tw
            ? "分析：加密需 24/7；傳統 24/5 在收市前後常塌陷。"
            : zh
              ? "分析：加密需 24/7；传统 24/5 在收市前后常塌陷。"
              : "Analysis: crypto wants 24/7; traditional 24/5 often collapses around closes.",
        ),
      ],
    },
    latency: {
      analysis: tw
        ? `延遲檔映射為代理分（超低 92 / 低 74 / 中 48）。${webSeries.length ? "已對 LP 官網做真實 HTTP 探測（TTFB，非 FIX 延遲）。" : "無官網可探測。"} 正式 p95 需在目標機房實測 FIX。`
        : zh
          ? `延迟档映射为代理分（超低 92 / 低 74 / 中 48）。${webSeries.length ? "已对 LP 官网做真实 HTTP 探测（TTFB，非 FIX 延迟）。" : "无官网可探测。"} 正式 p95 需在目标机房实测 FIX。`
          : `Latency tiers mapped to proxy scores (ultra-low 92 / low 74 / medium 48).${webSeries.length ? " Real HTTP website probes (TTFB — not FIX latency) ran for LP sites." : " No websites to probe."} True p95 needs colo FIX measurement.`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, [...webIds, "lp-fix"]),
      ],
      details: [
        ...(steps.find((s) => s.id === "latency")?.details ?? []),
        ...(liveApi?.websiteProbes.map((p) =>
          p.ok
            ? `${p.name}: HTTP ${p.status} · TTFB ${p.ttfbMs}ms · ${p.url}`
            : `${p.name}: unavailable — ${p.error ?? "probe failed"}${p.url ? ` · ${p.url}` : ""}`,
        ) ?? []),
      ],
      charts: [
        bar(
          "latency",
          tw ? "延遲檔代理分" : zh ? "延迟档代理分" : "Latency-tier proxy",
          latencySeries,
          tw
            ? "倉庫延遲檔代理；官網 TTFB 見明細（≠ quote→ack）。"
            : zh
              ? "仓库延迟档代理；官网 TTFB 见明细（≠ quote→ack）。"
              : "Repository latency-tier proxy; website TTFB is in details (≠ quote→ack).",
        ),
        ...(webSeries.length
          ? [
              bar(
                "web-ttfb",
                tw ? "官網 TTFB 代理（越高=越快）" : zh ? "官网 TTFB 代理（越高=越快）" : "Website TTFB proxy (higher=faster)",
                webSeries,
                tw
                  ? "由真實 fetch 的 TTFB 換算；僅反映官網可達性，不是交易延遲。"
                  : zh
                    ? "由真实 fetch 的 TTFB 换算；仅反映官网可达性，不是交易延迟。"
                    : "Derived from real fetch TTFB — site reachability only, not trading latency.",
              ),
            ]
          : []),
      ],
    },
    lastlook: {
      analysis: tw
        ? "無公開 API 可提供 last-look / 拒單遙測。本步明確標記無法獲取；圖表僅重申代理適配。"
        : zh
          ? "无公开 API 可提供 last-look / 拒单遥测。本步明确标记无法获取；图表仅重申代理适配。"
          : "No public API exposes last-look / reject telemetry. This step marks that gap explicitly; the chart only restates proxy fit.",
      dataSources: [
        ...sourcesFromAttempts(liveApi, ["lp-lastlook", "lp-tca"]),
        ...avail,
      ],
      details: [
        ...(steps.find((s) => s.id === "lastlook")?.details ?? []),
        ...(liveApi?.attempts
          .filter((a) => a.id === "lp-lastlook" || a.id === "lp-tca")
          .map((a) =>
            tw || zh
              ? `无法获取 · ${a.name}：${a.howToGet ?? a.error}`
              : `Unavailable · ${a.name}: ${a.howToGet ?? a.error}`,
          ) ?? [
          tw || zh
            ? "无法获取 · Last-look / 拒单：需 drop copy 与 LP 书面政策"
            : "Unavailable · Last-look / rejects: need drop-copy + written LP policy",
        ]),
      ],
      charts: [
        bar(
          "lastlook-proxy",
          tw ? "代理適配（非拒單率）" : zh ? "代理适配（非拒单率）" : "Proxy fit (not reject rate)",
          scoreSeries,
          tw
            ? "無法繪製拒單率圖 — 無公開 API；請向 LP 索取 drop copy。"
            : zh
              ? "无法绘制拒单率图 — 无公开 API；请向 LP 索取 drop copy。"
              : "Cannot chart reject rates — no public API; request drop-copy from the LP.",
        ),
      ],
    },
    stress: {
      analysis: tw
        ? `壓力窗需約定掃單。${liveApi?.market?.change24hPct != null ? `公開 24h 變動 ${liveApi.market.change24hPct.toFixed(2)}%（${liveApi.market.source}）僅作波動背景，不是 LP 壓力成交。` : "無公開 24h 波動可用。"}${liveApi?.candles?.stats ? ` 歷史區間收益 ${liveApi.candles.stats.returnPct.toFixed(2)}%（${liveApi.candles.stats.bars} 日 K）。` : ""} LP 壓力窗成交樣本無法公開取得。`
        : zh
          ? `压力窗需约定扫单。${liveApi?.market?.change24hPct != null ? `公开 24h 变动 ${liveApi.market.change24hPct.toFixed(2)}%（${liveApi.market.source}）仅作波动背景，不是 LP 压力成交。` : "无公开 24h 波动可用。"}${liveApi?.candles?.stats ? ` 历史区间收益 ${liveApi.candles.stats.returnPct.toFixed(2)}%（${liveApi.candles.stats.bars} 日 K）。` : ""} LP 压力窗成交样本无法公开取得。`
          : `Stress readiness needs scheduled sweeps.${liveApi?.market?.change24hPct != null ? ` Public 24h change ${liveApi.market.change24hPct.toFixed(2)}% (${liveApi.market.source}) is volatility context only — not LP stress fills.` : " No public 24h change available."}${liveApi?.candles?.stats ? ` Historical period return ${liveApi.candles.stats.returnPct.toFixed(2)}% (${liveApi.candles.stats.bars} daily candles).` : ""} LP stress fills are not publicly available.`,
      dataSources: [
        ...sourcesFromAttempts(liveApi, [
          "coingecko",
          "coinbase-ticker",
          "history-candles",
          "lp-stress",
          "lp-tca",
        ]),
        ...avail,
      ],
      details: [
        ...(steps.find((s) => s.id === "stress")?.details ?? []),
        ...(liveApi?.market?.change24hPct != null
          ? [`24h change=${liveApi.market.change24hPct.toFixed(2)}% · ${liveApi.market.source}`]
          : [
              tw || zh
                ? "无法获取 · 公开 24h 波动或 LP 压力窗成交"
                : "Unavailable · public 24h change and/or LP stress fills",
            ]),
        ...(histDetail ? [histDetail] : []),
      ],
      charts: [
        ...(kline ? [{ ...kline, id: "stress-history-kline" }] : []),
        bar(
          "stress-plan",
          tw ? "壓力就緒代理（計劃分）" : zh ? "压力就绪代理（计划分）" : "Stress readiness proxy (plan score)",
          subjects.map((s) => ({
            label: s.name,
            value: s.usedByVantage ? 70 : 45,
          })),
          tw
            ? "計劃分 ≠ 實盤壓力結果；公開波動與歷史 K 線見上圖/明細。"
            : zh
              ? "计划分 ≠ 实盘压力结果；公开波动与历史 K 线见上图/明细。"
              : "Plan score ≠ live stress fills; public volatility and history K-line are above/in details.",
        ),
      ],
    },
    counterparty: {
      analysis: tw
        ? `監管標籤來自倉庫。FCA/ASIC 無免費機器可讀 API（見資料來源）。${liveApi?.websiteProbes.some((p) => p.ok) ? "已對部分 LP 官網做真實可達性探測。" : "官網探測未成功。"}`
        : zh
          ? `监管标签来自仓库。FCA/ASIC 无免费机器可读 API（见数据来源）。${liveApi?.websiteProbes.some((p) => p.ok) ? "已对部分 LP 官网做真实可达性探测。" : "官网探测未成功。"}`
          : `Regulation tags come from the repository. FCA/ASIC have no free machine-readable API (see sources).${liveApi?.websiteProbes.some((p) => p.ok) ? " Real website reachability probes ran for some LPs." : " Website probes did not succeed."}`,
      dataSources: [
        ...avail,
        ...regs,
        ...sourcesFromAttempts(liveApi, webIds),
      ],
      details: [
        ...(steps.find((s) => s.id === "counterparty")?.details ?? []),
        ...(liveApi?.websiteProbes.map((p) =>
          p.ok
            ? `${p.name} site OK · HTTP ${p.status} · ${p.ttfbMs}ms`
            : `${p.name} site unavailable — ${p.error ?? "n/a"}`,
        ) ?? []),
      ],
      charts: [
        bar(
          "reg-clarity",
          tw ? "監管標籤清晰度代理" : zh ? "监管标签清晰度代理" : "Regulation-tag clarity proxy",
          lps.slice(0, 5).map((lp) => ({
            label: lp.name,
            value: lp.regulation.some((r) => /unverified/i.test(r))
              ? 25
              : lp.regulation.length
                ? 85
                : 40,
          })),
          tw
            ? "低分=未核實標籤；牌照需人工在 FCA/ASIC 網頁核對（無 API）。"
            : zh
              ? "低分=未核实标签；牌照需人工在 FCA/ASIC 网页核对（无 API）。"
              : "Low score = unverified tags; licence checks need manual FCA/ASIC web search (no API).",
        ),
      ],
    },
    proscons: {
      analysis: tw
        ? `綜合知識庫優劣與本輪代理分。${liveApi?.productWiki ? `百科摘要：${liveApi.productWiki.title}。` : "品種百科本次未取得。"}`
        : zh
          ? `综合知识库优劣与本轮代理分。${liveApi?.productWiki ? `百科摘要：${liveApi.productWiki.title}。` : "品种百科本次未取得。"}`
          : `Merges KB pros/cons with this run’s proxy scores.${liveApi?.productWiki ? ` Wiki: ${liveApi.productWiki.title}.` : " Product wiki unavailable this run."}`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, ["wikipedia", "coinbase-ticker", "frankfurter", "coingecko"]),
      ],
      details: [
        ...(steps.find((s) => s.id === "proscons")?.details ?? []),
        ...(liveApi?.productWiki
          ? [`${liveApi.productWiki.title}: ${liveApi.productWiki.extract}`]
          : []),
      ],
      charts: [
        bar(
          "proscons-scores",
          tw ? "綜合對照代理分" : zh ? "综合对照代理分" : "Synthesis proxy scores",
          scoreSeries,
          tw
            ? "分析：文字優劣應與柱狀高低一致；若矛盾，以實盤樣本為準。"
            : zh
              ? "分析：文字优劣应与柱状高低一致；若矛盾，以实盘样本为准。"
              : "Analysis: narrative pros/cons should align with bar height; if not, trust live samples.",
        ),
      ],
    },
    verdict: {
      analysis: tw
        ? `最終紅黃綠是相對該品種的代理適配。本輪真實 API：成功 ${liveApi?.attempts.filter((a) => a.ok).length ?? 0} / ${liveApi?.attempts.length ?? 0}；FIX/TCA/拒單/壓力窗仍無法獲取。${mktLine ? ` ${mktLine}` : ""}`
        : zh
          ? `最终红黄绿是相对该品种的代理适配。本轮真实 API：成功 ${liveApi?.attempts.filter((a) => a.ok).length ?? 0} / ${liveApi?.attempts.length ?? 0}；FIX/TCA/拒单/压力窗仍无法获取。${mktLine ? ` ${mktLine}` : ""}`
          : `Final RYG is product-relative proxy fit. Real APIs this run: ${liveApi?.attempts.filter((a) => a.ok).length ?? 0}/${liveApi?.attempts.length ?? 0} ok; FIX/TCA/rejects/stress remain unavailable.${mktLine ? ` ${mktLine}` : ""}`,
      dataSources: [...avail, ...allLiveSources(liveApi), ...regs],
      details: [
        ...(steps.find((s) => s.id === "verdict")?.details ?? []),
        ...liveFacts,
        ...(liveApi
          ? [
              tw || zh
                ? `API 汇总：成功 ${liveApi.attempts.filter((a) => a.ok).length}，失败 ${liveApi.attempts.filter((a) => !a.ok).length}（含无公开 API 项）`
                : `API summary: ${liveApi.attempts.filter((a) => a.ok).length} ok, ${liveApi.attempts.filter((a) => !a.ok).length} failed/unavailable (incl. no-public-API items)`,
            ]
          : []),
      ],
      charts: [
        bar(
          "verdict-scores",
          tw ? "結論用代理適配分" : zh ? "结论用代理适配分" : "Verdict proxy fit scores",
          scoreSeries,
          tw
            ? "綠≥85 / 黃65–84 / 紅<65。缺失的 FIX/TCA 見獲取方式。"
            : zh
              ? "绿≥85 / 黄65–84 / 红<65。缺失的 FIX/TCA 见获取方式。"
              : "Green≥85 / Yellow 65–84 / Red<65. Missing FIX/TCA paths are listed under How to get.",
        ),
      ],
    },
  };

  const FALLBACK_URL =
    "https://www.equidity.com/blog/how-to-select-a-liquidity-provider-for-your-brokerage/";

  const ensureUrls = (sources: QualityDataSource[]): QualityDataSource[] => {
    const attemptById = new Map((liveApi?.attempts ?? []).map((a) => [a.id, a]));
    return sources.map((ds) => {
      if (ds.url) return ds;
      const attempt = attemptById.get(ds.id);
      if (attempt?.url) return { ...ds, url: attempt.url };
      if (ds.id === "repo") return { ...ds, url: "/repository" };
      if (ds.id === "kb") return { ...ds, url: "/knowledge" };
      if (ds.id.startsWith("web-")) {
        const slug = ds.id.slice(4);
        const site = lps.find((x) => x.slug === slug)?.website;
        if (site) return { ...ds, url: site };
      }
      return { ...ds, url: FALLBACK_URL };
    });
  };

  return steps.map((step) => {
    const extra = byId[step.id] ?? {};
    return {
      ...step,
      analysis: extra.analysis ?? step.result,
      result: extra.result ?? step.result,
      details: extra.details ?? step.details,
      dataSources: ensureUrls(extra.dataSources ?? avail),
      charts: extra.charts ?? [],
    };
  });
}
