import {
  asTimeString,
  asTimestamp,
  formatDueWhen,
  formatSgtTimestamp,
  parseDueTime,
} from "./format";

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

describe("due time", () => {
  it("normalizes PG time strings and rejects invalid clocks", () => {
    expect(asTimeString("09:30:00")).toBe("09:30");
    expect(asTimeString("9:05")).toBe("09:05");
    expect(asTimeString(null)).toBeNull();
    expect(asTimeString("25:00")).toBeNull();
  });

  it("parses client HH:MM values", () => {
    expect(parseDueTime("14:00")).toBe("14:00");
    expect(parseDueTime("14:00:00")).toBe("14:00");
    expect(parseDueTime("")).toBeNull();
    expect(parseDueTime("9:00")).toBeNull();
    expect(parseDueTime("24:00")).toBeNull();
  });

  it("formats due date with optional time", () => {
    expect(formatDueWhen("2026-11-30")).toMatch(/30/);
    expect(formatDueWhen("2026-11-30", "14:30")).toMatch(/14:30/);
  });
});
