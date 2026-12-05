import { describe, expect, it } from "vitest";
import { extractAmountSen } from "./amount";
import { detectSource, parseNotification } from "./index";

// Real notification formats (names and account numbers replaced). See docs/notification-samples.md.

describe("extractAmountSen", () => {
  it.each([
    ["RM 150.00", 15000],
    ["RM12.3", 1230],
    ["RM 1,234.56", 123456],
    ["RM 5", 500],
    ["has transferred RM 1.00 to you", 100],
  ])("%s → %i", (input, expected) => {
    expect(extractAmountSen(input)).toBe(expected);
  });

  it("returns null without an amount", () => {
    expect(extractAmountSen("Tambahkan dana ke Savings Pot anda")).toBeNull();
  });
});

describe("detectSource", () => {
  it.each([
    ["com.maybank2u.life MAE", "maybank"],
    ["my.com.aeonbank AEON Bank", "aeon"],
    ["my.com.tngdigital.ewallet TNG eWallet", "tng"],
    ["com.whatsapp WhatsApp", null],
  ])("%s → %s", (app, expected) => {
    expect(detectSource(app)).toBe(expected);
  });
});

describe("maybank", () => {
  it("parses a transfer out to another bank/wallet", () => {
    const result = parseNotification("maybank", {
      title: "Maybank2u: Transfer",
      text: "You've transferred RM 1.00 to ALI BIN ABU's TOUCH N GO eWALLET account ending ****1234. REF: 000000000M",
    });
    expect(result).toEqual({
      source: "maybank",
      direction: "out",
      amountSen: 100,
      counterparty: "ALI BIN ABU",
      method: "transfer",
      destination: "TOUCH N GO eWALLET",
    });
  });

  it("parses a truncated transfer out", () => {
    const result = parseNotification("maybank", {
      title: "Maybank2u: Transfer",
      text: "You've transferred RM 150.00 to ALI BIN AB...",
    });
    expect(result?.direction).toBe("out");
    expect(result?.amountSen).toBe(15000);
    expect(result?.counterparty).toBe("ALI BIN AB");
  });

  it("parses funds received (curly apostrophe)", () => {
    const result = parseNotification("maybank", {
      title: "Maybank2u: Funds Received",
      text: "You’ve just received RM 1.00 in your account ending ***1234. REF: 20261206TNGDMYNB010ORM00000000",
    });
    expect(result).toEqual({
      source: "maybank",
      direction: "in",
      amountSen: 100,
      counterparty: null,
      method: "transfer",
      destination: null,
    });
  });
});

describe("tng", () => {
  it("parses a DuitNow transfer out", () => {
    const result = parseNotification("tng", {
      title: "DuitNow Transfer is successful!",
      text: "You have successfully transferred RM 1.00 to ALI BIN ABU.",
    });
    expect(result).toEqual({
      source: "tng",
      direction: "out",
      amountSen: 100,
      counterparty: "ALI BIN ABU",
      method: "duitnow",
      destination: null,
    });
  });

  it("parses money received", () => {
    const result = parseNotification("tng", {
      title: "You’ve received money!",
      text: "ALI BIN ABU B has transferred RM 1.00 to you. Tap here to check the transaction details.",
    });
    expect(result).toEqual({
      source: "tng",
      direction: "in",
      amountSen: 100,
      counterparty: "ALI BIN ABU B",
      method: "duitnow",
      destination: null,
    });
  });
});

describe("aeon", () => {
  it("parses an incoming DuitNow transfer (truncated)", () => {
    const result = parseNotification("aeon", {
      title: "Anda telah menerima pindahan...",
      text: "Anda telah menerima pindahan secara DuitNow sebanyak RM 150.00 pada 2026...",
    });
    expect(result?.direction).toBe("in");
    expect(result?.amountSen).toBe(15000);
    expect(result?.method).toBe("duitnow");
  });

  it("parses a payment out", () => {
    const result = parseNotification("aeon", {
      title: "Bayaran berjaya",
      text: "Anda telah membuat transaksi sebanyak RM 1.00 pada 06 Dec 2026, 12:07:36 AM.",
    });
    expect(result).toEqual({
      source: "aeon",
      direction: "out",
      amountSen: 100,
      counterparty: null,
      method: "bayaran",
      destination: null,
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
