import { describe, expect, it } from "vitest";
import { daysUntil, monthlySen, nextRenewal, parseDate, paymentSen } from "./subscriptions";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day).getTime();
const ymd = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];

describe("nextRenewal", () => {
  it("returns the anchor when it is today or later", () => {
    expect(ymd(nextRenewal({ anchorDate: d(2026, 12, 6), cycle: "monthly" }, d(2026, 12, 6)))).toEqual([2026, 12, 6]);
    expect(ymd(nextRenewal({ anchorDate: d(2026, 12, 20), cycle: "monthly" }, d(2026, 12, 6)))).toEqual([2026, 12, 20]);
  });

  it("rolls a past monthly date forward", () => {
    expect(ymd(nextRenewal({ anchorDate: d(2026, 10, 15), cycle: "monthly" }, d(2026, 12, 16)))).toEqual([2027, 1, 15]);
  });

  it("clamps month-end dates", () => {
    expect(ymd(nextRenewal({ anchorDate: d(2027, 1, 31), cycle: "monthly" }, d(2027, 2, 1)))).toEqual([2027, 2, 28]);
  });

  it("walks a far-future anchor back to the next occurrence", () => {
    expect(ymd(nextRenewal({ anchorDate: d(2027, 3, 10), cycle: "monthly" }, d(2026, 12, 6)))).toEqual([2026, 12, 10]);
  });

  it("handles yearly", () => {
    expect(ymd(nextRenewal({ anchorDate: d(2026, 3, 1), cycle: "yearly" }, d(2026, 12, 6)))).toEqual([2027, 3, 1]);
  });
});

describe("costs", () => {
  it("converts USD with rate and fee", () => {
    expect(paymentSen({ amountMinor: 2000, currency: "USD" }, 4.5, 1)).toBe(9090);
    expect(paymentSen({ amountMinor: 1590, currency: "MYR" }, 4.5, 1)).toBe(1590);
  });

  it("spreads yearly cost per month", () => {
    expect(monthlySen({ amountMinor: 12000, currency: "MYR", cycle: "yearly", anchorDate: 0 }, 4.5, 0)).toBe(1000);
  });
});

describe("dates", () => {
  it("parses dd/mm/yyyy and rejects invalid dates", () => {
    expect(parseDate("15/12/2026")).toBe(d(2026, 12, 15));
    expect(parseDate("31/2/2027")).toBeNull();
    expect(parseDate("2026-12-15")).toBeNull();
  });

  it("counts days", () => {
    expect(daysUntil(new Date(d(2026, 12, 9)), d(2026, 12, 6) + 5 * 3_600_000)).toBe(3);
  });
});
