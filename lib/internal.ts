import type { Direction, Source } from "./parsers";

export type MatchableTransaction = {
  id: number;
  source: Source;
  direction: Direction;
  amountSen: number;
  counterparty: string | null;
  occurredAt: number;
};

const PAIR_WINDOW_MS = 15 * 60 * 1000;
const MIN_NAME_LENGTH = 8;

const normalizeName = (name: string) =>
  name
    .toUpperCase()
    .replace(/[^A-Z ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** True when a (possibly truncated) counterparty name is the owner's own name. */
export const isOwnName = (counterparty: string | null, ownerName: string): boolean => {
  if (!counterparty) return false;
  const cp = normalizeName(counterparty);
  const owner = normalizeName(ownerName);
  if (cp.length < MIN_NAME_LENGTH || owner.length < MIN_NAME_LENGTH) return false;
  return owner.startsWith(cp) || cp.startsWith(owner);
};

/**
 * Finds transfers between the owner's own accounts so they are not counted as income/spending:
 * - counterparty is the owner's own name, or
 * - an "out" on one account and an "in" of the same amount on another account within 15 minutes.
 */
export const findInternalTransferIds = (
  transactions: MatchableTransaction[],
  ownerName: string,
): Set<number> => {
  const internal = new Set<number>();

  for (const t of transactions) {
    if (isOwnName(t.counterparty, ownerName)) internal.add(t.id);
  }

  const sorted = [...transactions].sort((a, b) => a.occurredAt - b.occurredAt);
  const paired = new Set<number>();

  for (const out of sorted) {
    if (out.direction !== "out" || paired.has(out.id)) continue;
    const match = sorted.find(
      (t) =>
        t.direction === "in" &&
        !paired.has(t.id) &&
        t.source !== out.source &&
        t.amountSen === out.amountSen &&
        Math.abs(t.occurredAt - out.occurredAt) <= PAIR_WINDOW_MS,
    );
    if (!match) continue;
    paired.add(out.id);
    paired.add(match.id);
    internal.add(out.id);
    internal.add(match.id);
  }

  return internal;
};
