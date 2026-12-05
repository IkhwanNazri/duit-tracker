import { describe, expect, it } from "vitest";
import { formatRM } from "./format";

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
