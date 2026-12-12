/**
 * Prefetch inventory + step skip gates for quality research.
 * Steps that hard-require closed/paid APIs are skipped with an explicit note.
 */

import type { Locale } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";
import type { LiveApiAttempt, QualityLiveApiBundle } from "@/lib/quality-live-apis";
import type { QualityStep } from "@/lib/quality-research";

export type ApiAccess = "open" | "closed" | "paid";

export type ApiPrefetchItem = {
  id: string;
  name: string;
  url: string;
  access: ApiAccess;
  ok: boolean;
  summary?: string;
  howToGet?: string;
  error?: string;
};

export type ApiPrefetchInventory = {
  fetchedAt: string;
  symbol?: string;
  open: ApiPrefetchItem[];
  closed: ApiPrefetchItem[];
  paid: ApiPrefetchItem[];
  summaryLine: string;
};

/** Classify an attempt if access was not set at fetch time. */
export function classifyApiAccess(a: LiveApiAttempt): ApiAccess {
  if (a.access) return a.access;
  if (a.ok) return "open";
  // LP-private / intentional no-public-API gaps → paid/commercial.
  if (a.id.startsWith("lp-") || a.id === "fx-bbo") return "paid";
  if (
    /not a public API|no free public|needs LP FIX|paid feed|purchase|commercial/i.test(
      `${a.error ?? ""}`,
    )
  ) {
    return "paid";
  }
  // Public endpoint that failed this run (HTTP/timeout/geo-block) → closed.
  return "closed";
}

function toItem(a: LiveApiAttempt): ApiPrefetchItem {
  const access = classifyApiAccess(a);
  return {
    id: a.id,
    name: a.name,
    url: a.url,
    access,
    ok: a.ok,
    summary: a.summary,
    howToGet: a.howToGet,
    error: a.error,
  };
}

export function buildApiPrefetchInventory(
  live: QualityLiveApiBundle,
  locale: Locale,
): ApiPrefetchInventory {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  const items = live.attempts.map(toItem);
  const open = items.filter((i) => i.access === "open" && i.ok);
  const closed = items.filter((i) => i.access === "closed");
  const paid = items.filter((i) => i.access === "paid");
  const summaryLine = tw
    ? `API 預取完成：開放 ${open.length} · 不開放/失敗 ${closed.length} · 需購買/商務 ${paid.length}`
    : zh
      ? `API 预取完成：开放 ${open.length} · 不开放/失败 ${closed.length} · 需购买/商务 ${paid.length}`
      : `API prefetch done: open ${open.length} · closed/failed ${closed.length} · paid/commercial ${paid.length}`;
  return {
    fetchedAt: live.fetchedAt,
    symbol: live.symbol,
    open,
    closed,
    paid,
    summaryLine,
  };
}

/**
 * Hard requirements: if every listed attempt is unavailable (closed/paid / !ok),
 * the step is skipped. Soft steps (repo-backed) are never skipped here.
 */
const HARD_REQUIREMENTS: Record<
  string,
  { attemptIds: string[]; whyZh: string; whyTw: string; whyEn: string }
> = {
  lastlook: {
    attemptIds: ["lp-lastlook"],
    whyZh: "需要 Last-look / 拒单遥测 API（不开放，需向 LP 购买或商务开通）",
    whyTw: "需要 Last-look / 拒單遙測 API（不開放，需向 LP 購買或商務開通）",
    whyEn: "Needs last-look / reject telemetry API (not open — purchase or BD access from LP)",
  },
  stress: {
    attemptIds: ["lp-stress"],
    whyZh: "需要压力窗实盘成交 API（不开放，需向 LP 购买或 PoC 开通）",
    whyTw: "需要壓力窗實盤成交 API（不開放，需向 LP 購買或 PoC 開通）",
    whyEn: "Needs stress-window live-fill API (not open — purchase or PoC access from LP)",
  },
};

function attemptsUnavailable(
  live: QualityLiveApiBundle | undefined,
  ids: string[],
): LiveApiAttempt[] {
  if (!live) {
    return ids.map((id) => ({
      id,
      name: id,
      url: "",
      ok: false,
      access: "paid" as const,
      error: "not prefetched",
    }));
  }
  const matched = live.attempts.filter(
    (a) => ids.includes(a.id) || ids.some((id) => a.id.startsWith(id)),
  );
  if (!matched.length) {
    return ids.map((id) => ({
      id,
      name: id,
      url: "",
      ok: false,
      access: "paid" as const,
      error: "missing from prefetch",
    }));
  }
  return matched.filter((a) => !a.ok);
}

export function applyUnavailableStepSkips(
  steps: QualityStep[],
  live: QualityLiveApiBundle | undefined,
  locale: Locale,
): QualityStep[] {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";

  return steps.map((step) => {
    const rule = HARD_REQUIREMENTS[step.id];
    if (!rule) return step;

    const missing = attemptsUnavailable(live, rule.attemptIds);
    // Skip only when ALL required attempts are unavailable (or missing).
    const required = live
      ? live.attempts.filter(
          (a) =>
            rule.attemptIds.includes(a.id) ||
            rule.attemptIds.some((id) => a.id.startsWith(id)),
        )
      : [];
    const allMissing =
      required.length === 0
        ? missing.length > 0
        : required.every((a) => !a.ok);

    if (!allMissing) return step;

    const why = tw ? rule.whyTw : zh ? rule.whyZh : rule.whyEn;
    const names = (required.length ? required : missing)
      .map((a) => {
        const access = classifyApiAccess(a);
        const tag =
          access === "paid"
            ? tw
              ? "需購買/商務"
              : zh
                ? "需购买/商务"
                : "paid/commercial"
            : tw
              ? "不開放"
              : zh
                ? "不开放"
                : "closed";
        return `${a.name}（${tag}）`;
      })
      .join(zh || tw ? "、" : ", ");

    const skipNote = tw
      ? `已跳過：預取時 ${names || why} 不可用。${why}`
      : zh
        ? `已跳过：预取时 ${names || why} 不可用。${why}`
        : `Skipped: prefetch found ${names || "required APIs"} unavailable. ${why}`;

    return {
      ...step,
      status: "skipped",
      result: skipNote,
      analysis: skipNote,
      details: [
        skipNote,
        ...(required.length
          ? required.map((a) => {
              const access = classifyApiAccess(a);
              const tag =
                access === "paid"
                  ? tw || zh
                    ? "需购买/商务"
                    : "paid/commercial"
                  : tw || zh
                    ? "不开放/失败"
                    : "closed/failed";
              return `${a.name} · ${tag}${a.howToGet ? ` · ${a.howToGet}` : a.error ? ` · ${a.error}` : ""}`;
            })
          : []),
        ...(step.dataSources
          ?.filter((d) => !d.available)
          .slice(0, 4)
          .map((d) =>
            tw || zh
              ? `数据缺口 · ${d.name}${d.howToGet ? `：${d.howToGet}` : ""}`
              : `Gap · ${d.name}${d.howToGet ? `: ${d.howToGet}` : ""}`,
          ) ?? []),
      ],
      // Keep sources for transparency; show an explicit empty/gap viz — never invent scores.
      charts: [
        {
          id: `${step.id}-skip-gap`,
          title: tw
            ? "本步所需資料（無）"
            : zh
              ? "本步所需数据（无）"
              : "Data required for this step (none)",
          kind: "table" as const,
          series: [],
          origin: "unavailable" as const,
          tableHeaders: tw || zh ? ["來源", "狀態", "說明"] : ["Source", "Status", "Note"],
          tableRows: (required.length ? required : missing).map((a) => {
            const access = classifyApiAccess(a);
            const tag =
              access === "paid"
                ? tw || zh
                  ? "需购买/商务"
                  : "paid/commercial"
                : tw || zh
                  ? "不开放/失败"
                  : "closed/failed";
            return [a.name, tag, a.howToGet || a.error || "—"];
          }),
          analysis: skipNote,
        },
        {
          id: `${step.id}-skip-empty`,
          title: tw
            ? "實測圖表（故意留空）"
            : zh
              ? "实测图表（故意留空）"
              : "Measured chart (intentionally empty)",
          kind: "empty" as const,
          series: [],
          origin: "unavailable" as const,
          emptyReason: why,
          analysis: skipNote,
        },
      ],
      pros: [],
      cons: [skipNote],
      skipReason: skipNote,
    };
  });
}

export function accessLabel(access: ApiAccess, locale: Locale): string {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";
  if (access === "open") return tw ? "開放" : zh ? "开放" : "Open";
  if (access === "paid") return tw ? "需購買/商務" : zh ? "需购买/商务" : "Paid / commercial";
  return tw ? "不開放" : zh ? "不开放" : "Closed";
}
