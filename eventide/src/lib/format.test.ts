import { asTimestamp, formatSgtTimestamp } from "./format";

describe("timestamps", () => {
  it("normalizes Date and string instants", () => {
    expect(asTimestamp(new Date("2026-11-30T01:00:00.000Z"))).toBe("2026-11-30T01:00:00.000Z");
    expect(asTimestamp("2026-11-30T01:00:00.000Z")).toBe("2026-11-30T01:00:00.000Z");
    expect(asTimestamp(null)).toBeNull();
  });

  it("formats SGT wall time for create/finish stamps", () => {
    // 01:00 UTC = 09:00 SGT
    const label = formatSgtTimestamp("2026-11-30T01:00:00.000Z");
    expect(label).toMatch(/30/);
    expect(label).toMatch(/09:00/);
  });
});
