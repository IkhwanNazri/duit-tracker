import { cleanCounterparty, extractAmountSen } from "./amount";
import type { Parser } from "./types";

// "You have successfully transferred RM 1.00 to NAME."
const OUTGOING_TRANSFER = /You have successfully transferred RM\s?[\d,.]+ to (.+?)\.?\s*$/i;

// "NAME has transferred RM 1.00 to you. Tap here to check the transaction details."
const INCOMING_TRANSFER = /^(.+?) has transferred RM\s?[\d,.]+ to you/i;

export const parseTng: Parser = ({ text }) => {
  const amountSen = extractAmountSen(text);
  if (amountSen === null) return null;

  const outgoing = OUTGOING_TRANSFER.exec(text);
  if (outgoing) {
    return {
      source: "tng",
      direction: "out",
      amountSen,
      counterparty: cleanCounterparty(outgoing[1]),
      method: "duitnow",
      destination: null,
    };
  }

  const incoming = INCOMING_TRANSFER.exec(text);
  if (incoming) {
    return {
      source: "tng",
      direction: "in",
      amountSen,
      counterparty: cleanCounterparty(incoming[1]),
      method: "duitnow",
      destination: null,
    };
  }

  return null;
};
