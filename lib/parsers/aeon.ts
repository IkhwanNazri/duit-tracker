import { cleanCounterparty, extractAmountSen } from "./amount";
import type { Parser } from "./types";

const INCOMING_DUITNOW = /Anda telah menerima pindahan secara DuitNow sebanyak RM/i;
const PAYER = /daripada (.+?)(?:\.\s|\.$|$)/i;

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
    };
  }

  // Outgoing / card formats are added once real samples exist.
  return null;
};
