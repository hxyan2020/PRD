import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { buildIntegrationFeasibility } from "@/lib/lp-integration";

describe("buildIntegrationFeasibility", () => {
  it("covers commercial API, fees, and BD path for priority LPs", () => {
    const lps = SEED_LPS.filter((l) =>
      ["binance", "isprime", "onezero"].includes(l.slug),
    );
    const report = buildIntegrationFeasibility({
      locale: "zh-CN",
      product: "BTCUSD",
      lps,
    });
    expect(report.profiles).toHaveLength(3);
    const binance = report.profiles.find((p) => p.slug === "binance")!;
    expect(binance.api.commercialReady).toBe(true);
    expect(binance.fees.known).toBe(true);
    expect(binance.fees.publicScheduleUrl).toMatch(/binance/i);
    expect(binance.contact.formUrl).toBeTruthy();
    expect(binance.summary).toMatch(/可商用接口/);

    const isprime = report.profiles.find((p) => p.slug === "isprime")!;
    expect(isprime.fees.known).toBe(false);
    expect(isprime.fees.howToGet || isprime.fees.howCalculated).toMatch(/无法|Request|term/i);
  });
});
