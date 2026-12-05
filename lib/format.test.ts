import { describe, expect, it } from "vitest";
import { formatDayLabel, formatRM, formatRMShort, parseAmountToSen } from "./format";

describe("formatRM", () => {
  it.each([
    [0, "RM 0.00"],
    [5, "RM 0.05"],
    [15000, "RM 150.00"],
    [123456789, "RM 1,234,567.89"],
    [-1230, "-RM 12.30"],
  ])("%i → %s", (sen, expected) => {
    expect(formatRM(sen)).toBe(expected);
  });
});

describe("formatRMShort", () => {
  it.each([
    [1500000, "RM 15,000"],
    [125050, "RM 1,251"],
  ])("%i → %s", (sen, expected) => {
    expect(formatRMShort(sen)).toBe(expected);
  });
});

describe("parseAmountToSen", () => {
  it.each([
    ["15000", 1500000],
    ["15,000", 1500000],
    ["12.3", 1230],
    ["0.05", 5],
    ["RM 6,000", 600000],
  ])("%s → %i", (input, expected) => {
    expect(parseAmountToSen(input)).toBe(expected);
  });

  it.each(["", "abc", "1.234", "-5"])("rejects %s", (input) => {
    expect(parseAmountToSen(input)).toBeNull();
  });
});

describe("formatDayLabel", () => {
  const now = new Date(2026, 11, 6, 12, 0).getTime();
  it("labels today, yesterday and older days", () => {
    expect(formatDayLabel(new Date(2026, 11, 6, 0, 5).getTime(), now)).toBe("Hari ini");
    expect(formatDayLabel(new Date(2026, 11, 5, 23, 0).getTime(), now)).toBe("Semalam");
    expect(formatDayLabel(new Date(2026, 11, 1).getTime(), now)).toBe("1 Dis 2026");
  });
});
