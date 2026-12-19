import { describe, expect, it } from "vitest";
import {
  FINAL_METHODOLOGY,
  GUIDE_INTRO,
  GUIDE_SECTIONS,
  PHASES,
  TEST_MODES,
} from "@/lib/data/lp-quality-testing";

describe("final LP quote-quality methodology", () => {
  it("defines four complementary test modes", () => {
    expect(TEST_MODES).toHaveLength(4);
    expect(TEST_MODES.map((m) => m.modeEn)).toEqual([
      "LP Demo / UAT",
      "Historical backtest",
      "Live quote shadow",
      "Small live fills",
    ]);
  });

  it("states the combined new-product pipeline", () => {
    expect(FINAL_METHODOLOGY.pipelineEn).toContain("LP UAT");
    expect(FINAL_METHODOLOGY.pipelineEn).toContain("historical backtest");
    expect(FINAL_METHODOLOGY.pipelineEn).toContain("live quote shadow");
    expect(FINAL_METHODOLOGY.pipelineEn).toContain("small live");
    expect(FINAL_METHODOLOGY.pipelineZh).toContain("影子测试");
    expect(FINAL_METHODOLOGY.pipelineShortEn).toMatch(/reuse|skip|shadow/i);
  });

  it("lists caveats that separate UAT/backtest from live proof", () => {
    expect(FINAL_METHODOLOGY.caveatsEn.length).toBeGreaterThanOrEqual(4);
    expect(FINAL_METHODOLOGY.caveatsEn.join(" ")).toMatch(/last look/i);
    expect(FINAL_METHODOLOGY.caveatsZh.join(" ")).toMatch(/生产流动性/);
  });

  it("phases follow diligence → UAT → backtest → shadow → live", () => {
    expect(PHASES.map((p) => p.phaseEn)).toEqual([
      "0. Desk due diligence",
      "1. LP Demo / UAT",
      "2. Historical broker backtest",
      "3. Live quote shadow",
      "4. Small live fills + go-live",
    ]);
  });

  it("frames the page as How to Use with detailed per-step methodology", () => {
    expect(GUIDE_INTRO.titleZh).toMatch(/如何使用/);
    expect(GUIDE_INTRO.titleEn).toMatch(/How to use/i);
    expect(GUIDE_SECTIONS).toHaveLength(8);
    for (const s of GUIDE_SECTIONS) {
      expect(s.bodyZh.length).toBeGreaterThanOrEqual(4);
      expect(s.bodyEn.length).toBeGreaterThanOrEqual(4);
      expect((s.bulletsZh ?? []).length).toBeGreaterThanOrEqual(4);
      expect((s.bulletsEn ?? []).length).toBeGreaterThanOrEqual(4);
      const zhChars = s.bodyZh.join("").length;
      expect(zhChars).toBeGreaterThan(180);
    }
  });
});
