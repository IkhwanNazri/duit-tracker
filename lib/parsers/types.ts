export type Source = "maybank" | "aeon" | "tng";

export type Direction = "in" | "out";

export type ParsedTransaction = {
  source: Source;
  direction: Direction;
  /** Amount in sen (RM12.30 → 1230). */
  amountSen: number;
  /** Payee for outgoing, payer for incoming, when the notification names one. */
  counterparty: string | null;
  /** e.g. "transfer", "duitnow", "bayaran". */
  method: string;
  /** Destination bank/wallet when the notification names it (e.g. "TOUCH N GO eWALLET"). */
  destination: string | null;
};

export type NotificationInput = {
  title: string;
  text: string;
};

/** Returns null when the notification is not a transaction (promo, reminder, etc). */
export type Parser = (input: NotificationInput) => ParsedTransaction | null;
