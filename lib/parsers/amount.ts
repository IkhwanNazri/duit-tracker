const AMOUNT_PATTERN = /RM\s?([\d,]+(?:\.\d{1,2})?)/i;

/** Finds the first "RM 1,234.50" style amount and returns it in sen. */
export const extractAmountSen = (text: string): number | null => {
  const match = AMOUNT_PATTERN.exec(text);
  if (!match?.[1]) return null;

  const [ringgit = "0", sen = ""] = match[1].replace(/,/g, "").split(".");
  return Number(ringgit) * 100 + Number(sen.padEnd(2, "0"));
};

/** Cleans a captured name: trims, drops a trailing "..." from truncated notifications. */
export const cleanCounterparty = (raw: string | undefined): string | null => {
  if (!raw) return null;
  const cleaned = raw.replace(/(\.{3}|…)$/, "").trim();
  return cleaned.length > 0 ? cleaned : null;
};
