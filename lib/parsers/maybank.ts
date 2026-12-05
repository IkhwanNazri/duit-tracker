import { cleanCounterparty, extractAmountSen } from "./amount";
import type { Parser } from "./types";

const OUTGOING_TRANSFER = /You've transferred RM\s?[\d,.]+ to (.+?)(?: from | on |\.\s|$)/i;

export const parseMaybank: Parser = ({ text }) => {
  const amountSen = extractAmountSen(text);
  if (amountSen === null) return null;

  const transfer = OUTGOING_TRANSFER.exec(text);
  if (transfer) {
    return {
      source: "maybank",
      direction: "out",
      amountSen,
      counterparty: cleanCounterparty(transfer[1]),
      method: "transfer",
    };
  }

  // Other Maybank formats (received, card, bill) are added once real samples exist.
  return null;
};
