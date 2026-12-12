"use client";

import { QualityCandleChart } from "@/components/QualityCandleChart";
import { useI18n } from "@/lib/i18n/context";
import type { HistoricalCandles } from "@/lib/quality-live-apis";
import type { QualityChart } from "@/lib/quality-research";
import { isZh } from "@/lib/i18n/locale";

export function QualityHistoryKlinePanel({
  candles,
  locale,
}: {
  candles: HistoricalCandles;
  locale: string;
}) {
  const { t } = useI18n();
  const zh = isZh(locale as "en" | "zh-CN" | "zh-TW");
  const tw = locale === "zh-TW";
  const s = candles.stats;

  const chart: QualityChart = {
    id: "history-kline-main",
    title: tw
      ? `${candles.symbol} 歷史日 K（${candles.source}）`
      : zh
        ? `${candles.symbol} 历史日 K（${candles.source}）`
        : `${candles.symbol} historical daily K-line (${candles.source})`,
    kind: "candles",
    series: [],
    candles: candles.bars,
    candleMeta: {
      source: candles.source,
      sourceUrl: candles.sourceUrl,
      interval: candles.interval,
      note: candles.note,
      bars: s?.bars ?? candles.bars.length,
      from: s?.from,
      to: s?.to,
    },
    analysis: s
      ? tw
        ? `納入 ${s.bars} 根日 K（${s.from} → ${s.to}）。區間高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}，區間收益 ${s.returnPct.toFixed(2)}%。用於報價質量的波動/跳躍背景；非 LP 可成交盤口。`
        : zh
          ? `纳入 ${s.bars} 根日 K（${s.from} → ${s.to}）。区间高低 ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}，区间收益 ${s.returnPct.toFixed(2)}%。用于报价质量的波动/跳跃背景；非 LP 可成交盘口。`
          : `Loaded ${s.bars} daily candles (${s.from} → ${s.to}). Range ${s.rangeLow.toFixed(4)}–${s.rangeHigh.toFixed(4)}, period return ${s.returnPct.toFixed(2)}%. Context for quoting-quality volatility — not an LP executable book.`
      : chartFallback(zh, tw),
  };

  return (
    <div className="rounded-xl border border-teal/30 bg-teal-soft/20 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.historyKline")}
      </p>
      <h3 className="mt-1 font-display text-xl text-navy sm:text-2xl">
        {t("quality.historyKline.title")}
      </h3>
      <p className="mt-1 text-sm text-navy-2">{t("quality.historyKline.hint")}</p>
      <div className="mt-3">
        <QualityCandleChart chart={chart} />
      </div>
    </div>
  );
}

function chartFallback(zh: boolean, tw: boolean) {
  return tw
    ? "歷史 K 線用於報價質量分析的市況背景。"
    : zh
      ? "历史 K 线用于报价质量分析的市况背景。"
      : "Historical K-line provides market context for quoting-quality analysis.";
}
