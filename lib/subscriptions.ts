export type Cycle = "monthly" | "yearly";
export type Currency = "MYR" | "USD";

export type SubscriptionTerms = {
  /** Cents for USD, sen for MYR. */
  amountMinor: number;
  currency: Currency;
  cycle: Cycle;
  /** Any past or future billing date; later dates repeat from it. */
  anchorDate: number;
};

const DAY_MS = 86_400_000;

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** anchor + n months, clamping the day (31 Jan + 1 month → 28/29 Feb). */
const addMonths = (anchor: Date, months: number): Date => {
  const year = anchor.getFullYear();
  const month = anchor.getMonth() + months;
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(anchor.getDate(), lastDay));
};

/** The next billing date on or after today. */
export const nextRenewal = (terms: Pick<SubscriptionTerms, "anchorDate" | "cycle">, now = Date.now()): Date => {
  const anchor = new Date(startOfDay(terms.anchorDate));
  const today = startOfDay(now);
  const step = terms.cycle === "monthly" ? 1 : 12;

  if (anchor.getTime() >= today) {
    // Anchor in the future: walk back to the earliest occurrence that is still today or later.
    let n = 0;
    while (addMonths(anchor, -(n + 1) * step).getTime() >= today) n += 1;
    return addMonths(anchor, -n * step);
  }
  let n = 1;
  while (addMonths(anchor, n * step).getTime() < today) n += 1;
  return addMonths(anchor, n * step);
};

export const daysUntil = (date: Date, now = Date.now()): number =>
  Math.round((startOfDay(date.getTime()) - startOfDay(now)) / DAY_MS);

/** One payment in sen (USD converted with rate + bank fee %). */
export const paymentSen = (terms: Pick<SubscriptionTerms, "amountMinor" | "currency">, rate: number, feePercent: number): number =>
  terms.currency === "MYR" ? terms.amountMinor : Math.round(terms.amountMinor * rate * (1 + feePercent / 100));

/** Average cost per month in sen. */
export const monthlySen = (terms: SubscriptionTerms, rate: number, feePercent: number): number => {
  const payment = paymentSen(terms, rate, feePercent);
  return terms.cycle === "monthly" ? payment : Math.round(payment / 12);
};

/** "15/12/2026" → epoch ms (local midnight). Null when invalid. */
export const parseDate = (input: string): number | null => {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(input.trim());
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d.getTime();
};

export const formatDateInput = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};
