import { cleanCounterparty, extractAmountSen } from "./amount";
import type { Parser } from "./types";

// "You've transferred RM 1.00 to NAME's TOUCH N GO eWALLET account ending ****4871. REF: ..."
// "You've transferred RM 150.00 to NAME..." (truncated)
const OUTGOING_TRANSFER =
  /You[’']ve transferred RM\s?[\d,.]+ to (.+?)(?:[’']s (.+?) account ending|\.\s*REF:|$)/i;

// "You’ve just received RM 1.00 in your account ending ***4854. REF: ..."
const INCOMING = /You[’']ve just received RM/i;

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
      destination: cleanCounterparty(transfer[2]),
    };
  }

  if (INCOMING.test(text)) {
    return {
      source: "maybank",
      direction: "in",
      amountSen,
      counterparty: null,
      method: "transfer",
      destination: null,
    };
  }

  return null;
};
