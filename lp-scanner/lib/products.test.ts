import { describe, expect, it } from "vitest";
import { inferAssetClass, resolveProduct } from "@/lib/products";

describe("resolveProduct asset-type recognition", () => {
  it("keeps catalog hits", () => {
    expect(resolveProduct("XAUUSD")?.assetClass).toBe("metals");
    expect(resolveProduct("EURUSD")?.assetClass).toBe("fx");
    expect(resolveProduct("BTCUSD")?.assetClass).toBe("crypto");
    expect(resolveProduct("NAS100")?.assetClass).toBe("indices");
    expect(resolveProduct("USOIL")?.assetClass).toBe("energies");
  });

  it("infers crypto for new alts and USDT pairs", () => {
    expect(resolveProduct("XRPUSD")?.assetClass).toBe("crypto");
    expect(resolveProduct("ADAUSDT")?.assetClass).toBe("crypto");
    expect(resolveProduct("DOGEUSD")?.assetClass).toBe("crypto");
    expect(resolveProduct("avaxusdt")?.assetClass).toBe("crypto");
  });

  it("infers indices / energies / metals heuristics", () => {
    expect(resolveProduct("GER40")?.assetClass).toBe("indices");
    expect(resolveProduct("JP225")?.assetClass).toBe("indices");
    expect(resolveProduct("HK50")?.assetClass).toBe("indices");
    expect(resolveProduct("BRENT")?.assetClass).toBe("energies");
    expect(resolveProduct("NATGAS")?.assetClass).toBe("energies");
    expect(resolveProduct("XPTUSD")?.assetClass).toBe("metals");
  });

  it("infers FX only for ISO currency pairs", () => {
    expect(resolveProduct("AUDJPY")?.assetClass).toBe("fx");
    expect(resolveProduct("EURGBP")?.assetClass).toBe("fx");
    // XRPUSD must NOT collapse to FX
    expect(inferAssetClass("XRPUSD")).toBe("crypto");
  });

  it("treats short equity tickers as equities, not FX", () => {
    expect(resolveProduct("TSLA")?.assetClass).toBe("equities");
  });
});
