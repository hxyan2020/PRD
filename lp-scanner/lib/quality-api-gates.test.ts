import { describe, expect, it } from "vitest";
import {
  applyUnavailableStepSkips,
  buildApiPrefetchInventory,
  classifyApiAccess,
} from "@/lib/quality-api-gates";
import type { QualityLiveApiBundle } from "@/lib/quality-live-apis";
import type { QualityStep } from "@/lib/quality-research";

function bundle(partial?: Partial<QualityLiveApiBundle>): QualityLiveApiBundle {
  return {
    fetchedAt: new Date().toISOString(),
    symbol: "XAUUSD",
    attempts: [
      {
        id: "coinbase-spot",
        name: "Coinbase spot",
        url: "https://api.coinbase.com/v2/prices/XAU-USD/spot",
        ok: true,
        access: "open",
        summary: "mid=2400",
      },
      {
        id: "lp-fix",
        name: "LP FIX",
        url: "https://example.com",
        ok: false,
        access: "paid",
        error: "not a public API",
        howToGet: "Request Demo/UAT",
      },
      {
        id: "lp-lastlook",
        name: "Last-look",
        url: "https://example.com",
        ok: false,
        access: "paid",
        error: "not a public API",
        howToGet: "Request drop copy",
      },
      {
        id: "lp-stress",
        name: "Stress fills",
        url: "https://example.com",
        ok: false,
        access: "paid",
        error: "not a public API",
        howToGet: "Schedule PoC sweeps",
      },
      {
        id: "market-tick",
        name: "Broken public tick",
        url: "https://example.com/tick",
        ok: false,
        access: "closed",
        error: "HTTP 451",
      },
    ],
    websiteProbes: [],
    ...partial,
  };
}

function stubStep(id: string, title: string): QualityStep {
  return {
    id,
    index: 1,
    title,
    action: "act",
    result: "result",
    details: ["d"],
    status: "done",
    pros: ["p"],
    cons: ["c"],
    dataSources: [{ id: "repo", name: "repo", available: true, url: "/repository" }],
    charts: [
      {
        id: "c",
        title: "t",
        kind: "bar",
        series: [{ label: "a", value: 1 }],
        analysis: "a",
      },
    ],
  };
}

describe("quality API gates", () => {
  it("classifies open / paid / closed", () => {
    expect(classifyApiAccess({ id: "x", name: "x", url: "", ok: true })).toBe("open");
    expect(
      classifyApiAccess({
        id: "lp-tca",
        name: "TCA",
        url: "",
        ok: false,
        error: "not a public API",
      }),
    ).toBe("paid");
    expect(
      classifyApiAccess({
        id: "coinbase-ticker",
        name: "tick",
        url: "",
        ok: false,
        error: "HTTP 451",
      }),
    ).toBe("closed");
  });

  it("builds prefetch inventory buckets", () => {
    const inv = buildApiPrefetchInventory(bundle(), "zh-CN");
    expect(inv.open).toHaveLength(1);
    expect(inv.paid.length).toBeGreaterThanOrEqual(3);
    expect(inv.closed).toHaveLength(1);
    expect(inv.summaryLine).toMatch(/开放|开放/);
    expect(inv.summaryLine).toMatch(/需购买/);
  });

  it("skips lastlook and stress when required APIs are paid/unavailable", () => {
    const steps = applyUnavailableStepSkips(
      [
        stubStep("scope", "scope"),
        stubStep("lastlook", "last look"),
        stubStep("stress", "stress"),
        stubStep("cost", "cost"),
      ],
      bundle(),
      "en",
    );
    expect(steps.find((s) => s.id === "scope")!.status).toBe("done");
    expect(steps.find((s) => s.id === "cost")!.status).toBe("done");
    const last = steps.find((s) => s.id === "lastlook")!;
    const stress = steps.find((s) => s.id === "stress")!;
    expect(last.status).toBe("skipped");
    expect(stress.status).toBe("skipped");
    expect(last.skipReason).toMatch(/Skipped|last-look/i);
    const stressCharts = stress.charts ?? [];
    expect(stressCharts.length).toBeGreaterThan(0);
    expect(
      stressCharts.every(
        (c) => c.origin === "unavailable" || c.kind === "empty" || c.kind === "table",
      ),
    ).toBe(true);
    expect(stressCharts.some((c) => c.kind === "empty")).toBe(true);
  });

  it("skips lastlook/stress even without liveApi prefetch", () => {
    const steps = applyUnavailableStepSkips(
      [stubStep("lastlook", "ll"), stubStep("session", "session")],
      undefined,
      "zh-CN",
    );
    expect(steps[0]!.status).toBe("skipped");
    expect(steps[0]!.result).toMatch(/已跳过/);
    expect(steps[1]!.status).toBe("done");
  });
});
