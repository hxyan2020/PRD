import { describe, expect, it } from "vitest";
import { LP_OPTIMAL_REGIONS, formatOptimalRegions, resolveOptimalRegions } from "@/lib/regions";
import { SEED_LPS } from "@/lib/data/seed-lps";

describe("optimal regions", () => {
  it("covers every seeded LP", () => {
    for (const lp of SEED_LPS) {
      expect(LP_OPTIMAL_REGIONS[lp.slug]?.length).toBeGreaterThan(0);
      expect(lp.optimalRegions?.length).toBeGreaterThan(0);
      expect(resolveOptimalRegions(lp.slug)).toEqual(LP_OPTIMAL_REGIONS[lp.slug]);
    }
  });

  it("formats bilingual flags", () => {
    expect(formatOptimalRegions(["UK", "SG"], "en")).toContain("🇬🇧");
    expect(formatOptimalRegions(["UK", "SG"], "zh-CN")).toContain("新加坡");
    expect(formatOptimalRegions(["UK", "SG"], "zh-TW")).toContain("新加坡");
    expect(formatOptimalRegions(["AU"], "zh-TW")).toContain("澳大利亞");
  });

  it("maps every region to a local flag SVG path", async () => {
    const { REGION_META } = await import("@/lib/regions");
    const { readdirSync } = await import("node:fs");
    const { join } = await import("node:path");
    const dir = join(process.cwd(), "public/flags");
    const files = new Set(readdirSync(dir));
    for (const meta of Object.values(REGION_META)) {
      expect(meta.flagSrc.startsWith("/flags/")).toBe(true);
      const file = meta.flagSrc.replace("/flags/", "");
      expect(files.has(file)).toBe(true);
    }
  });
});

