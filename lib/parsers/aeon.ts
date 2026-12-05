import { cleanCounterparty, extractAmountSen } from "./amount";
import type { Parser } from "./types";

// "Anda telah menerima pindahan secara DuitNow sebanyak RM 150.00 pada 2026..."
const INCOMING_DUITNOW = /Anda telah menerima pindahan secara DuitNow sebanyak RM/i;
const PAYER = /daripada (.+?)(?:\.\s|\.$|$)/i;

// Title "Bayaran berjaya": "Anda telah membuat transaksi sebanyak RM 1.00 pada 06 Dec 2026, 12:07:36 AM."
const OUTGOING_PAYMENT = /Anda telah membuat transaksi sebanyak RM/i;

export const parseAeon: Parser = ({ text }) => {
  const amountSen = extractAmountSen(text);
  if (amountSen === null) return null;

  if (INCOMING_DUITNOW.test(text)) {
    return {
      source: "aeon",
      direction: "in",
      amountSen,
      counterparty: cleanCounterparty(PAYER.exec(text)?.[1]),
      method: "duitnow",
      destination: null,
    };
  }

  if (OUTGOING_PAYMENT.test(text)) {
    return {
      source: "aeon",
      direction: "out",
      amountSen,
      counterparty: null,
      method: "bayaran",
      destination: null,
    };
  }

  return null;
};
