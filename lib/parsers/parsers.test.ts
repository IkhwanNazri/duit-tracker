import { describe, expect, it } from "vitest";
import { extractAmountSen } from "./amount";
import { detectSource, parseNotification } from "./index";

describe("extractAmountSen", () => {
  it.each([
    ["RM 150.00", 15000],
    ["RM12.3", 1230],
    ["RM 1,234.56", 123456],
    ["RM 5", 500],
  ])("%s → %i", (input, expected) => {
    expect(extractAmountSen(input)).toBe(expected);
  });

  it("returns null without an amount", () => {
    expect(extractAmountSen("Tambahkan dana ke Savings Pot anda")).toBeNull();
  });
});

describe("detectSource", () => {
  it.each([
    ["MAE", "maybank"],
    ["com.maybank2u.life", "maybank"],
    ["AEON Bank", "aeon"],
    ["my.com.tngdigital.ewallet", "tng"],
    ["WhatsApp", null],
  ])("%s → %s", (app, expected) => {
    expect(detectSource(app)).toBe(expected);
  });
});

describe("maybank", () => {
  it("parses an outgoing transfer (truncated)", () => {
    const result = parseNotification("maybank", {
      title: "Maybank2u: Transfer",
      text: "You've transferred RM 150.00 to NAMA PENERIMA BIN AB...",
    });
    expect(result).toEqual({
      source: "maybank",
      direction: "out",
      amountSen: 15000,
      counterparty: "NAMA PENERIMA BIN AB",
      method: "transfer",
    });
  });
});

describe("aeon", () => {
  it("parses an incoming DuitNow transfer (truncated)", () => {
    const result = parseNotification("aeon", {
      title: "Anda telah menerima pindahan...",
      text: "Anda telah menerima pindahan secara DuitNow sebanyak RM 150.00 pada 2026...",
    });
    expect(result).toEqual({
      source: "aeon",
      direction: "in",
      amountSen: 15000,
      counterparty: null,
      method: "duitnow",
    });
  });

  it("ignores Savings Pot reminders", () => {
    const result = parseNotification("aeon", {
      title: "Savings Pot kahwin sudah sedia",
      text: "Tambahkan dana ke Savings Pot anda dan mula menabung hari ini.",
    });
    expect(result).toBeNull();
  });
});
