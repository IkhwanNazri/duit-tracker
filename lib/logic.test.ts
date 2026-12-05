import { describe, expect, it } from "vitest";
import { usdToSen } from "./fx";
import { goalProgress, monthsElapsed } from "./goals";
import { findInternalTransferIds, isOwnName, type MatchableTransaction } from "./internal";

describe("isOwnName", () => {
  const owner = "ALI BIN ABU BAKAR";
  it.each([
    ["ALI BIN ABU BAKAR", true],
    ["ALI BIN ABU B", true], // truncated by the bank
    ["ali bin abu", true],
    ["SITI BINTI AHMAD", false],
    ["ALI", false], // too short to trust
    [null, false],
  ])("%s → %s", (cp, expected) => {
    expect(isOwnName(cp, owner)).toBe(expected);
  });

  it("is false when no owner name is set", () => {
    expect(isOwnName("ALI BIN ABU", "")).toBe(false);
  });
});

describe("findInternalTransferIds", () => {
  const t = (
    id: number,
    source: MatchableTransaction["source"],
    direction: MatchableTransaction["direction"],
    minute: number,
    counterparty: string | null = null,
    amountSen = 100,
  ): MatchableTransaction => ({ id, source, direction, amountSen, counterparty, occurredAt: minute * 60_000 });

  it("pairs an out and an in of the same amount on different accounts", () => {
    const ids = findInternalTransferIds([t(1, "maybank", "out", 0), t(2, "tng", "in", 1)], "");
    expect([...ids].sort()).toEqual([1, 2]);
  });

  it("does not pair across a long gap or a different amount", () => {
    const ids = findInternalTransferIds(
      [t(1, "maybank", "out", 0), t(2, "tng", "in", 60), t(3, "aeon", "in", 1, null, 500)],
      "",
    );
    expect(ids.size).toBe(0);
  });

  it("uses the owner name", () => {
    const ids = findInternalTransferIds([t(1, "tng", "out", 0, "ALI BIN ABU B")], "ALI BIN ABU BAKAR");
    expect([...ids]).toEqual([1]);
  });
});

describe("goalProgress", () => {
  const created = new Date(2026, 11, 6).getTime();

  it("splits the target over the months left", () => {
    const p = goalProgress({ targetSen: 1_500_000, initialSen: 0, entriesSen: 0, months: 12, createdAt: created }, created);
    expect(p.monthlyNeededSen).toBe(125_000);
    expect(p.monthsLeft).toBe(12);
    expect(p.targetDate.getFullYear()).toBe(2027);
  });

  it("updates live as money comes in and months pass", () => {
    const later = new Date(2027, 2, 6).getTime(); // 3 months later
    const p = goalProgress({ targetSen: 600_000, initialSen: 100_000, entriesSen: 50_000, months: 6, createdAt: created }, later);
    expect(p.collectedSen).toBe(150_000);
    expect(p.remainingSen).toBe(450_000);
    expect(p.monthsLeft).toBe(3);
    expect(p.monthlyNeededSen).toBe(150_000);
  });

  it("is done when the target is reached and never asks for less than one month", () => {
    const p = goalProgress({ targetSen: 1000, initialSen: 1200, entriesSen: 0, months: 1, createdAt: created }, created);
    expect(p.done).toBe(true);
    expect(p.ratio).toBe(1);
    expect(p.monthlyNeededSen).toBe(0);
  });
});

describe("monthsElapsed", () => {
  it("counts whole months only", () => {
    expect(monthsElapsed(new Date(2026, 11, 6).getTime(), new Date(2027, 0, 5).getTime())).toBe(0);
    expect(monthsElapsed(new Date(2026, 11, 6).getTime(), new Date(2027, 0, 6).getTime())).toBe(1);
  });
});

describe("usdToSen", () => {
  it("applies rate and bank fee", () => {
    expect(usdToSen(20, 4.5, 0)).toBe(9000);
    expect(usdToSen(20, 4.5, 1)).toBe(9090);
  });
});
