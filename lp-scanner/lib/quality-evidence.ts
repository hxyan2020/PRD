import { isZh } from "@/lib/i18n/locale";
import type {
  ChartDataOrigin,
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

function candleOrigin(note?: string): ChartDataOrigin {
  if (!note) return "live";
  if (/synthetic|proxy|合成|代理|PAXG/i.test(note)) return "synthetic";
  return "live";
}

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
  const origin = candleOrigin(c.note);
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
    origin,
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
        ? `報價質量分析納入 ${s.bars} 根日 K（${s.from}→${s.to}），區間收益 ${s.returnPct.toFixed(2)}%，高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}。${origin === "synthetic" ? "來源標為合成/代理 — " : ""}用於波動/跳躍背景，非 LP FIX 盤口。`
        : zh
          ? `报价质量分析纳入 ${s.bars} 根日 K（${s.from}→${s.to}），区间收益 ${s.returnPct.toFixed(2)}%，高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}。${origin === "synthetic" ? "来源标为合成/代理 — " : ""}用于波动/跳跃背景，非 LP FIX 盘口。`
          : `Quoting-quality analysis includes ${s.bars} daily candles (${s.from}→${s.to}), return ${s.returnPct.toFixed(2)}%, range ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}.${origin === "synthetic" ? " Marked synthetic/proxy — " : " "}Volatility context — not LP FIX book.`
      : tw
        ? "已載入歷史 K 線作為報價質量背景。"
        : zh
          ? "已载入历史 K 线作为报价质量背景。"
          : "Historical K-line loaded as quoting-quality context.",
  };
}

/** Close-price line from the same OHLC used for candles — only when bars exist. */
function historyCloseLine(
  live: QualityLiveApiBundle | undefined,
  locale: Locale,
  id = "history-close-line",
): QualityChart | null {
  const c = live?.candles;
  if (!c?.bars?.length) return null;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const origin = candleOrigin(c.note);
  return {
    id,
    title: tw
      ? `${c.symbol} 收盤價走勢（${c.source}）`
      : zh
        ? `${c.symbol} 收盘价走势（${c.source}）`
        : `${c.symbol} close-price line (${c.source})`,
    kind: "line",
    series: [],
    origin,
    linePoints: c.bars.map((b) => ({ t: b.t, v: b.c })),
    analysis: tw
      ? `由同一批日 K 收盤價繪製的折線；${origin === "synthetic" ? "合成/代理數據，" : ""}僅作波動背景，非 LP 報價軌跡。`
      : zh
        ? `由同一批日 K 收盘价绘制的折线；${origin === "synthetic" ? "合成/代理数据，" : ""}仅作波动背景，非 LP 报价轨迹。`
        : `Line from the same daily closes;${origin === "synthetic" ? " synthetic/proxy —" : ""} volatility context only, not an LP quote tape.`,
  };
}

function emptyChart(
  id: string,
  title: string,
  reason: string,
  analysis: string,
): QualityChart {
  return {
    id,
    title,
    kind: "empty",
    series: [],
    origin: "unavailable",
    emptyReason: reason,
    analysis,
  };
}

function tableChart(
  id: string,
  title: string,
  headers: string[],
  rows: string[][],
  analysis: string,
  origin: ChartDataOrigin,
): QualityChart {
  return {
    id,
    title,
    kind: "table",
    series: [],
    tableHeaders: headers,
    tableRows: rows,
    origin,
    analysis,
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
  origin: ChartDataOrigin = "repo-proxy",
  unit = "/100",
): QualityChart {
  return { id, kind: "bar", title, series, analysis, unit, origin };
}

function noKlineEmpty(locale: Locale, live: QualityLiveApiBundle | undefined): QualityChart {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const attempt = live?.attempts.find((a) => a.id === "history-candles");
  const reason = tw
    ? "本輪無歷史日 K / OHLC 樣本"
    : zh
      ? "本轮无历史日 K / OHLC 样本"
      : "No historical daily K-line / OHLC sample this run";
  return emptyChart(
    "history-kline-missing",
    tw ? "歷史 K 線（無數據）" : zh ? "历史 K 线（无数据）" : "Historical K-line (no data)",
    reason,
    attempt?.howToGet ||
      (tw
        ? "結論不引用 K 線波動；需公開 OHLC API 或付費行情後再繪。"
        : zh
          ? "结论不引用 K 线波动；需公开 OHLC API 或付费行情后再绘。"
          : "Conclusion does not cite K-line volatility; need a public OHLC API or paid feed before plotting."),
  );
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
  const closeLine = historyCloseLine(liveApi, locale);
  const klineOrEmpty = kline ? [kline] : [noKlineEmpty(locale, liveApi)];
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
        ...klineOrEmpty,
        ...(closeLine ? [closeLine] : []),
        bar(
          "scope-scores",
          tw ? "候選代理適配分（倉庫）" : zh ? "候选代理适配分（仓库）" : "Candidate proxy fit (repository)",
          scoreSeries,
          tw
            ? "分數來自倉庫能力提示 + 定價/時段/覆蓋啟發式；公開行情/K 線僅作市況基準，非 LP TCA。標為倉庫代理，非實盤測分。"
            : zh
              ? "分数来自仓库能力提示 + 定价/时段/覆盖启发式；公开行情/K 线仅作市况基准，非 LP TCA。标为仓库代理，非实盘测分。"
              : "Scores from repository heuristics; public tick/K-line is market context only — not LP TCA. Tagged repo-proxy, not a live measured score.",
          "repo-proxy",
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
            ? "公開行情/歷史 K 線欄反映本輪真實 fetch；FIX/TCA/拒單/壓力窗=0 表示本輪無樣本，不是捏造成功率。"
            : zh
              ? "公开行情/历史 K 线栏反映本轮真实 fetch；FIX/TCA/拒单/压力窗=0 表示本轮无样本，不是捏造成功率。"
              : "Public tick/history K-line bars reflect this run’s real fetches; FIX/TCA/rejects/stress = 0 means no sample this run — not an invented success rate.",
          "live",
        ),
        ...(kline
          ? [{ ...kline, id: "data-history-kline" }]
          : [{ ...noKlineEmpty(locale, liveApi), id: "data-history-kline-missing" }]),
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
        ...(liveApi?.bookDepth
          ? [
              tableChart(
                "coverage-l1",
                tw ? "公開 L1 深度（本輪真實 fetch）" : zh ? "公开 L1 深度（本轮真实 fetch）" : "Public L1 depth (this-run fetch)",
                tw
                  ? ["來源", "Bid size", "Ask size"]
                  : zh
                    ? ["来源", "Bid size", "Ask size"]
                    : ["Source", "Bid size", "Ask size"],
                [
                  [
                    liveApi.bookDepth.source,
                    String(liveApi.bookDepth.bidSize ?? "—"),
                    String(liveApi.bookDepth.askSize ?? "—"),
                  ],
                ],
                tw
                  ? "表格為公開 venue L1，不是 LP FIX 檔位。"
                  : zh
                    ? "表格为公开 venue L1，不是 LP FIX 档位。"
                    : "Table is public venue L1 — not LP FIX book levels.",
                "live",
              ),
            ]
          : [
              emptyChart(
                "coverage-l1-missing",
                tw ? "公開可成交盤口（無數據）" : zh ? "公开可成交盘口（无数据）" : "Public executable book (no data)",
                tw
                  ? "本輪無公開 L1/盤口 API 結果"
                  : zh
                    ? "本轮无公开 L1/盘口 API 结果"
                    : "No public L1/book API result this run",
                tw
                  ? "不捏造深度檔；需 LP FIX 或付費盤口後再填表。"
                  : zh
                    ? "不捏造深度档；需 LP FIX 或付费盘口后再填表。"
                    : "No invented depth levels — need LP FIX or a paid book before filling a table.",
              ),
            ]),
        bar(
          "coverage-scores",
          tw ? "可成交代理分（倉庫·相對品種）" : zh ? "可成交代理分（仓库·相对品种）" : "Executable proxy vs product (repo)",
          scoreSeries,
          liveApi?.bookDepth
            ? tw
              ? "柱狀為倉庫代理；上方表格才是本輪公開 L1。"
              : zh
                ? "柱状为仓库代理；上方表格才是本轮公开 L1。"
                : "Bars are repository proxies; the table above is this-run public L1."
            : tw
              ? "無公開盤口；柱狀僅反映倉庫覆蓋啟發式，非實測深度。"
              : zh
                ? "无公开盘口；柱状仅反映仓库覆盖启发式，非实测深度。"
                : "No public book; bars are coverage heuristics only — not measured depth.",
          "repo-proxy",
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
        ...(kline
          ? [{ ...kline, id: "cost-history-kline" }]
          : [{ ...noKlineEmpty(locale, liveApi), id: "cost-history-kline-missing" }]),
        ...(liveApi?.market?.spreadBps != null
          ? [
              tableChart(
                "cost-public-spread",
                tw ? "公開參考價差（本輪）" : zh ? "公开参考价差（本轮）" : "Public reference spread (this run)",
                tw || zh ? ["來源", "價差 bps", "時間"] : ["Source", "Spread bps", "As-of"],
                [
                  [
                    liveApi.market.source,
                    liveApi.market.spreadBps.toFixed(2),
                    liveApi.market.asOf,
                  ],
                ],
                tw
                  ? "公開 venue 價差，不是 LP 有效成本 / TCA。"
                  : zh
                    ? "公开 venue 价差，不是 LP 有效成本 / TCA。"
                    : "Public venue spread — not LP all-in cost / TCA.",
                "live",
              ),
            ]
          : [
              emptyChart(
                "cost-public-spread-missing",
                tw ? "公開可成交價差（無數據）" : zh ? "公开可成交价差（无数据）" : "Public executable spread (no data)",
                tw ? "本輪無公開價差樣本" : zh ? "本轮无公开价差样本" : "No public spread sample this run",
                tw
                  ? "不捏造 bps；TCA 需 LP 成交樣本。"
                  : zh
                    ? "不捏造 bps；TCA 需 LP 成交样本。"
                    : "No invented bps — TCA needs LP fill samples.",
              ),
            ]),
        bar(
          "pricing",
          tw ? "定價品質代理（倉庫×20）" : zh ? "定价质量代理（仓库×20）" : "Pricing-quality proxy (repo ×20)",
          pricingSeries,
          tw
            ? "柱狀是倉庫評級，不能替代成交後成本。"
            : zh
              ? "柱状是仓库评级，不能替代成交后成本。"
              : "Bars are repository grades — not post-trade cost.",
          "repo-proxy",
        ),
      ],
    },
    session: {
      analysis: tw
        ? `品種時段需求 ${session}：下表用倉庫 hours 欄逐 LP 對照（是/否）。${liveApi?.market ? `公開行情時間戳 ${liveApi.market.asOf}（${liveApi.market.source}）。` : "無公開行情時間戳可交叉驗證。"}`
        : zh
          ? `品种时段需求 ${session}：下表用仓库 hours 栏逐 LP 对照（是/否）。${liveApi?.market ? `公开行情时间戳 ${liveApi.market.asOf}（${liveApi.market.source}）。` : "无公开行情时间戳可交叉验证。"}`
          : `Product session need ${session}: table compares each LP repository hours field (yes/no).${liveApi?.market ? ` Public tick as-of ${liveApi.market.asOf} (${liveApi.market.source}).` : " No public tick timestamp to cross-check."}`,
      dataSources: [
        ...avail,
        ...sourcesFromAttempts(liveApi, ["coinbase-ticker", "coinbase-spot", "frankfurter", "er-api", "coingecko"]),
      ],
      details: [
        ...(steps.find((s) => s.id === "session")?.details ?? []),
        ...(liveApi?.market ? [`asOf=${liveApi.market.asOf} · source=${liveApi.market.source}`] : []),
      ],
      charts: [
        tableChart(
          "session-fit-table",
          tw
            ? `時段對照表（需求 ${session}）`
            : zh
              ? `时段对照表（需求 ${session}）`
              : `Session fit table (need ${session})`,
          tw || zh ? ["LP", "倉庫時段", "匹配"] : ["LP", "Repo hours", "Fit"],
          lps.slice(0, 8).map((lp) => {
            const fit =
              session === "24/7"
                ? lp.hours === "24/7" || lp.hours === "mixed"
                : session === "24/5"
                  ? lp.hours === "24/5" || lp.hours === "mixed"
                  : true;
            return [
              lp.name,
              lp.hours,
              fit ? (tw || zh ? "是" : "yes") : tw || zh ? "否" : "no",
            ];
          }),
          tw
            ? "表格直接來自倉庫 hours 欄，未捏造適配分。"
            : zh
              ? "表格直接来自仓库 hours 栏，未捏造适配分。"
              : "Table from repository hours fields — no invented fit scores.",
          "repo-proxy",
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
        tableChart(
          "latency-tiers",
          tw ? "延遲檔對照表（倉庫）" : zh ? "延迟档对照表（仓库）" : "Latency-tier table (repository)",
          tw || zh ? ["LP", "延遲檔", "代理分"] : ["LP", "Latency tier", "Proxy score"],
          lps.slice(0, 8).map((lp) => [
            lp.name,
            lp.latencyProfile,
            String(LATENCY_SCORE[lp.latencyProfile] ?? 50),
          ]),
          tw
            ? "檔位→分數映射寫死在代碼（超低92/低74/中48）；不是 FIX p95 實測。"
            : zh
              ? "档位→分数映射写死在代码（超低92/低74/中48）；不是 FIX p95 实测。"
              : "Tier→score mapping is coded (ultra-low 92 / low 74 / medium 48) — not FIX p95.",
          "repo-proxy",
        ),
        ...(webSeries.length
          ? [
              bar(
                "web-ttfb",
                tw ? "官網 TTFB（真實 HTTP·越高=越快）" : zh ? "官网 TTFB（真实 HTTP·越高=越快）" : "Website TTFB (real HTTP · higher=faster)",
                webSeries,
                tw
                  ? "由本輪真實 fetch 的 TTFB 換算；僅反映官網可達性，不是交易延遲。"
                  : zh
                    ? "由本轮真实 fetch 的 TTFB 换算；仅反映官网可达性，不是交易延迟。"
                    : "Derived from this-run fetch TTFB — site reachability only, not trading latency.",
                "live",
              ),
              tableChart(
                "web-ttfb-table",
                tw ? "官網探測明細" : zh ? "官网探测明细" : "Website probe detail",
                ["LP", "HTTP", "TTFB ms", "OK"],
                (liveApi?.websiteProbes ?? []).map((p) => [
                  p.name,
                  p.status != null ? String(p.status) : "—",
                  p.ttfbMs != null ? String(p.ttfbMs) : "—",
                  p.ok ? (tw || zh ? "是" : "yes") : tw || zh ? "否" : "no",
                ]),
                tw
                  ? "表格為本輪 HTTP 探測原始值。"
                  : zh
                    ? "表格为本轮 HTTP 探测原始值。"
                    : "Table is this-run HTTP probe raw values.",
                "live",
              ),
            ]
          : [
              emptyChart(
                "web-ttfb-missing",
                tw ? "官網 TTFB（無探測）" : zh ? "官网 TTFB（无探测）" : "Website TTFB (no probe)",
                tw ? "本輪無成功的官網 HTTP 探測" : zh ? "本轮无成功的官网 HTTP 探测" : "No successful website HTTP probe this run",
                tw
                  ? "不捏造延遲毫秒數；FIX quote→ack 仍需機房實測。"
                  : zh
                    ? "不捏造延迟毫秒数；FIX quote→ack 仍需机房实测。"
                    : "No invented latency ms — FIX quote→ack still needs colo measurement.",
              ),
            ]),
      ],
    },
    lastlook: {
      analysis: tw
        ? "無公開 API 可提供 last-look / 拒單遙測。本步只展示資料缺口表，不捏造拒單率或代理適配柱。"
        : zh
          ? "无公开 API 可提供 last-look / 拒单遥测。本步只展示数据缺口表，不捏造拒单率或代理适配柱。"
          : "No public API exposes last-look / reject telemetry. This step shows a data-gap table only — no invented reject rates or proxy-fit bars.",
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
        tableChart(
          "lastlook-gaps",
          tw ? "拒單 / Last-look 資料缺口" : zh ? "拒单 / Last-look 数据缺口" : "Reject / last-look data gaps",
          tw || zh ? ["指標", "本輪狀態", "如何獲取"] : ["Metric", "This run", "How to get"],
          [
            [
              tw || zh ? "拒單率" : "Reject rate",
              tw || zh ? "無樣本" : "No sample",
              tw || zh ? "向 LP 開 drop copy，分類 FIX 拒單碼" : "Enable LP drop-copy; classify FIX reject codes",
            ],
            [
              "Last look",
              tw || zh ? "無樣本" : "No sample",
              tw || zh ? "書面政策 + 時長遙測" : "Written policy + duration telemetry",
            ],
            [
              "TCA fills",
              tw || zh ? "無樣本" : "No sample",
              tw || zh ? "匯出成交做滑點/成交比" : "Export fills for slippage / fill ratio",
            ],
          ],
          tw
            ? "無公開 API — 不繪製假拒單率圖。"
            : zh
              ? "无公开 API — 不绘制假拒单率图。"
              : "No public API — refuse to chart fake reject rates.",
          "unavailable",
        ),
        emptyChart(
          "lastlook-chart-blocked",
          tw ? "拒單率圖（故意留空）" : zh ? "拒单率图（故意留空）" : "Reject-rate chart (intentionally empty)",
          tw ? "缺少 LP drop-copy / last-look 遙測" : zh ? "缺少 LP drop-copy / last-look 遥测" : "Missing LP drop-copy / last-look telemetry",
          tw
            ? "結論：本步無法用真實數據支撐拒單/成交質量判斷。"
            : zh
              ? "结论：本步无法用真实数据支撑拒单/成交质量判断。"
              : "Conclusion: this step cannot support fill/reject quality claims with real data.",
        ),
      ],
    },
    stress: {
      analysis: tw
        ? `壓力窗需約定掃單。${liveApi?.market?.change24hPct != null ? `公開 24h 變動 ${liveApi.market.change24hPct.toFixed(2)}%（${liveApi.market.source}）僅作波動背景，不是 LP 壓力成交。` : "無公開 24h 波動可用。"}${liveApi?.candles?.stats ? ` 歷史區間收益 ${liveApi.candles.stats.returnPct.toFixed(2)}%（${liveApi.candles.stats.bars} 日 K）。` : ""} LP 壓力窗成交樣本無法公開取得 — 不捏造「計劃分」。`
        : zh
          ? `压力窗需约定扫单。${liveApi?.market?.change24hPct != null ? `公开 24h 变动 ${liveApi.market.change24hPct.toFixed(2)}%（${liveApi.market.source}）仅作波动背景，不是 LP 压力成交。` : "无公开 24h 波动可用。"}${liveApi?.candles?.stats ? ` 历史区间收益 ${liveApi.candles.stats.returnPct.toFixed(2)}%（${liveApi.candles.stats.bars} 日 K）。` : ""} LP 压力窗成交样本无法公开取得 — 不捏造「计划分」。`
          : `Stress readiness needs scheduled sweeps.${liveApi?.market?.change24hPct != null ? ` Public 24h change ${liveApi.market.change24hPct.toFixed(2)}% (${liveApi.market.source}) is volatility context only — not LP stress fills.` : " No public 24h change available."}${liveApi?.candles?.stats ? ` Historical period return ${liveApi.candles.stats.returnPct.toFixed(2)}% (${liveApi.candles.stats.bars} daily candles).` : ""} LP stress fills are not public — no invented “plan scores”.`,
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
        ...(kline
          ? [{ ...kline, id: "stress-history-kline" }, ...(closeLine ? [{ ...closeLine, id: "stress-close-line" }] : [])]
          : [{ ...noKlineEmpty(locale, liveApi), id: "stress-history-kline-missing" }]),
        ...(liveApi?.market?.change24hPct != null
          ? [
              tableChart(
                "stress-public-vol",
                tw ? "公開波動背景（非 LP 壓力成交）" : zh ? "公开波动背景（非 LP 压力成交）" : "Public volatility context (not LP stress fills)",
                tw || zh ? ["來源", "24h 變動 %"] : ["Source", "24h change %"],
                [[liveApi.market.source, liveApi.market.change24hPct.toFixed(2)]],
                tw
                  ? "市況波動 ≠ LP 壓力窗成交質量。"
                  : zh
                    ? "市况波动 ≠ LP 压力窗成交质量。"
                    : "Market volatility ≠ LP stress-window fill quality.",
                "live",
              ),
            ]
          : []),
        emptyChart(
          "stress-fills-missing",
          tw ? "LP 壓力窗成交（無數據）" : zh ? "LP 压力窗成交（无数据）" : "LP stress-window fills (no data)",
          tw
            ? "無公開 LP 壓力窗成交 / 拒單樣本"
            : zh
              ? "无公开 LP 压力窗成交 / 拒单样本"
              : "No public LP stress-window fill / reject samples",
          tw
            ? "不繪製虛構「壓力就緒計劃分」；需與 LP 約定掃單後再測。"
            : zh
              ? "不绘制虚构「压力就绪计划分」；需与 LP 约定扫单后再测。"
              : "Refuse to invent a “stress readiness plan score”; schedule sweeps with the LP first.",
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
        tableChart(
          "reg-tags-table",
          tw ? "監管標籤表（倉庫原文）" : zh ? "监管标签表（仓库原文）" : "Regulation tags (repository text)",
          tw || zh ? ["LP", "監管標籤", "官網探測"] : ["LP", "Regulation tags", "Site probe"],
          lps.slice(0, 8).map((lp) => {
            const probe = liveApi?.websiteProbes.find((p) => p.slug === lp.slug || p.name === lp.name);
            const probeCell = probe
              ? probe.ok
                ? `HTTP ${probe.status ?? "—"} · ${probe.ttfbMs ?? "—"}ms`
                : tw || zh
                  ? `失敗：${probe.error ?? "n/a"}`
                  : `fail: ${probe.error ?? "n/a"}`
              : "—";
            return [
              lp.name,
              lp.regulation.join(", ") || (tw || zh ? "（空）" : "(empty)"),
              probeCell,
            ];
          }),
          tw
            ? "標籤來自倉庫字串，非 FCA/ASIC API 核驗；官網探測為本輪真實 HTTP（若有）。"
            : zh
              ? "标签来自仓库字符串，非 FCA/ASIC API 核验；官网探测为本轮真实 HTTP（若有）。"
              : "Tags are repository strings — not FCA/ASIC API verification; site probes are this-run HTTP when present.",
          "repo-proxy",
        ),
        emptyChart(
          "reg-api-missing",
          tw ? "牌照登記 API（無）" : zh ? "牌照登记 API（无）" : "Licence-register API (none)",
          tw
            ? "FCA/ASIC 無免費機器可讀核驗 API"
            : zh
              ? "FCA/ASIC 无免费机器可读核验 API"
              : "FCA/ASIC have no free machine-readable verification API",
          tw
            ? "不捏造「監管清晰度分數」；需人工在登記網頁核對簽約實體。"
            : zh
              ? "不捏造「监管清晰度分数」；需人工在登记网页核对签约实体。"
              : "Refuse to invent a “regulation clarity score”; verify the contracting entity on the register website.",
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
          tw ? "綜合對照代理分（倉庫）" : zh ? "综合对照代理分（仓库）" : "Synthesis proxy scores (repo)",
          scoreSeries,
          tw
            ? "柱狀為倉庫代理；文字優劣若與柱矛盾，以實盤樣本為準，不以本圖定論。"
            : zh
              ? "柱状为仓库代理；文字优劣若与柱矛盾，以实盘样本为准，不以本图定论。"
              : "Bars are repository proxies; if narrative conflicts with bars, trust live samples — not this chart alone.",
          "repo-proxy",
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
          tw ? "結論用代理適配分（倉庫）" : zh ? "结论用代理适配分（仓库）" : "Verdict proxy fit (repository)",
          scoreSeries,
          tw
            ? "綠≥85 / 黃65–84 / 紅<65。這是品種相對代理分，不是生產定論；FIX/TCA 缺口見獲取方式。"
            : zh
              ? "绿≥85 / 黄65–84 / 红<65。这是品种相对代理分，不是生产定论；FIX/TCA 缺口见获取方式。"
              : "Green≥85 / Yellow 65–84 / Red<65. Product-relative proxy only — not a production call; FIX/TCA gaps under How to get.",
          "repo-proxy",
        ),
        tableChart(
          "verdict-api-summary",
          tw ? "本輪真實 API 匯總" : zh ? "本轮真实 API 汇总" : "This-run real API summary",
          tw || zh ? ["狀態", "數量"] : ["Status", "Count"],
          [
            [
              tw || zh ? "成功（開放）" : "OK (open)",
              String(liveApi?.attempts.filter((a) => a.ok).length ?? 0),
            ],
            [
              tw || zh ? "失敗 / 無公開 API" : "Failed / no public API",
              String(liveApi?.attempts.filter((a) => !a.ok).length ?? 0),
            ],
          ],
          tw
            ? "計數來自本輪 fetch 結果，非估計。"
            : zh
              ? "计数来自本轮 fetch 结果，非估计。"
              : "Counts from this-run fetch outcomes — not estimates.",
          "live",
        ),
      ],
    },
  };

  const ensureUrls = (sources: QualityDataSource[]): QualityDataSource[] => {
    const attemptById = new Map((liveApi?.attempts ?? []).map((a) => [a.id, a]));
    return sources.map((ds) => {
      if (ds.url) return ds;
      const attempt = attemptById.get(ds.id);
      if (attempt?.url?.trim()) return { ...ds, url: attempt.url };
      if (ds.id === "repo") return { ...ds, url: "/repository" };
      if (ds.id === "kb") return { ...ds, url: "/knowledge" };
      if (ds.id.startsWith("web-")) {
        const slug = ds.id.slice(4);
        const site = lps.find((x) => x.slug === slug)?.website;
        if (site) return { ...ds, url: site };
      }
      // Leave url undefined when there is no real endpoint — howToGet must explain the gap.
      return ds;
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
