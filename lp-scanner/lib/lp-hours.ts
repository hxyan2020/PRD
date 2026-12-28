/**
 * Desk-facing open / closed session labels for each LP hours profile.
 * Coarse seed values (24/5, 24/7, mixed, market-hours) expand into clear 休市 copy.
 */

import type { Locale, LpRecord } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";

export type LpHoursSchedule = {
  code: LpRecord["hours"];
  /** Short open-session chip, e.g. 24/5 */
  openShort: string;
  /** One-line open description */
  openDetail: string;
  /** Explicit closed / holiday window — always present */
  closedShort: string;
  /** Longer closed-session note for tooltips / expand */
  closedDetail: string;
};

function scheduleFor(
  hours: LpRecord["hours"],
  category: LpRecord["category"],
  locale: Locale,
): LpHoursSchedule {
  const tw = locale === "zh-TW";
  const zh = isZh(locale);

  if (hours === "24/7") {
    return {
      code: hours,
      openShort: "24/7",
      openDetail: tw
        ? "全年近連續報價（加密原生場所）"
        : zh
          ? "全年近连续报价（加密原生场所）"
          : "Near-continuous quoting (crypto-native venues)",
      closedShort: tw ? "無固定休市" : zh ? "无固定休市" : "No fixed weekly close",
      closedDetail: tw
        ? "無週末常規休市；僅交易所/LP 計劃維護、風控熔斷或突發中斷時暫停。"
        : zh
          ? "无周末常规休市；仅交易所/LP 计划维护、风控熔断或突发中断时暂停。"
          : "No routine weekend close; pauses only for venue/LP maintenance, circuit breakers, or incidents.",
    };
  }

  if (hours === "24/5") {
    return {
      code: hours,
      openShort: "24/5",
      openDetail: tw
        ? "週一至週五報價（約週日晚開盤→週五晚收盤，時區以 LP 為準）"
        : zh
          ? "周一至周五报价（约周日晚开盘→周五晚收盘，时区以 LP 为准）"
          : "Mon–Fri quoting (roughly Sun open → Fri close; LP timezone applies)",
      closedShort: tw ? "週末休市" : zh ? "周末休市" : "Weekend closed",
      closedDetail: tw
        ? "週末休市（通常週五收盤→週日開盤）；聖誕/新年等重大假日可能額外休市或縮短時段；日切短暫維護以 LP 公告為準。"
        : zh
          ? "周末休市（通常周五收盘→周日开盘）；圣诞/新年等重大假日可能额外休市或缩短时段；日切短暂维护以 LP 公告为准。"
          : "Closed over the weekend (typically Fri close → Sun open). Major holidays (e.g. Christmas/New Year) may add closes or short sessions; brief daily rollover windows follow LP notices.",
    };
  }

  if (hours === "market-hours") {
    return {
      code: hours,
      openShort: tw ? "交易所時段" : zh ? "交易所时段" : "Exchange hours",
      openDetail: tw
        ? "跟隨底層交易所/市場開市時段"
        : zh
          ? "跟随底层交易所/市场开市时段"
          : "Follows underlying exchange / cash-market hours",
      closedShort: tw ? "週末+交易所假日休市" : zh ? "周末+交易所假日休市" : "Weekends + exchange holidays",
      closedDetail: tw
        ? "週末休市，並跟隨交易所官方假日休市日；半日市/提前收盤以交易所日曆為準。"
        : zh
          ? "周末休市，并跟随交易所官方假日休市日；半日市/提前收盘以交易所日历为准。"
          : "Closed on weekends and official exchange holidays; half-days follow the exchange calendar.",
    };
  }

  // mixed
  const cryptoTilt = category === "crypto" || category === "hybrid";
  return {
    code: hours,
    openShort: tw ? "混合時段" : zh ? "混合时段" : "Mixed",
    openDetail: cryptoTilt
      ? tw
        ? "按品種混合：加密近 24/7；外匯/貴金屬/指數偏市場時段"
        : zh
          ? "按品种混合：加密近 24/7；外汇/贵金属/指数偏市场时段"
          : "By product: crypto near 24/7; FX/metals/indices closer to market hours"
      : tw
        ? "按品種/場所混合開市（非單一 24/5 或 24/7）"
        : zh
          ? "按品种/场所混合开市（非单一 24/5 或 24/7）"
          : "Open hours vary by product/venue (not a single 24/5 or 24/7 book)",
    closedShort: cryptoTilt
      ? tw
        ? "非加密腿：週末/假日休市"
        : zh
          ? "非加密腿：周末/假日休市"
          : "Non-crypto legs: weekend/holiday close"
      : tw
        ? "週末/假日休市（視品種）"
        : zh
          ? "周末/假日休市（视品种）"
          : "Weekend/holiday closes (product-dependent)",
    closedDetail: cryptoTilt
      ? tw
        ? "加密腿通常無週末休市；外匯/貴金屬/指數腿週末休市，並可能跟隨交易所假日。以 LP 產品表為準。"
        : zh
          ? "加密腿通常无周末休市；外汇/贵金属/指数腿周末休市，并可能跟随交易所假日。以 LP 产品表为准。"
          : "Crypto legs usually have no weekend close; FX/metals/index legs close on weekends and may follow exchange holidays. Confirm on the LP product sheet."
      : tw
        ? "多數傳統品種週末休市；指數/股票 CFD 另加交易所假日。具體休市日以 LP 公告為準。"
        : zh
          ? "多数传统品种周末休市；指数/股票 CFD 另加交易所假日。具体休市日以 LP 公告为准。"
          : "Most traditional books close on weekends; index/equity CFDs also follow exchange holidays. Confirm closed days on LP notices.",
  };
}

/** Resolve open + closed session labels for an LP. */
export function describeLpHours(lp: Pick<LpRecord, "hours" | "category">, locale: Locale): LpHoursSchedule {
  return scheduleFor(lp.hours, lp.category, locale);
}

/** Compact two-part label for tables: open · closed. */
export function formatLpHoursCell(lp: Pick<LpRecord, "hours" | "category">, locale: Locale): {
  open: string;
  closed: string;
  title: string;
} {
  const s = describeLpHours(lp, locale);
  return {
    open: s.openShort,
    closed: s.closedShort,
    title: `${s.openDetail}\n${s.closedDetail}`,
  };
}
