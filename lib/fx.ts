export type FxRate = { rate: number; updatedAt: number };

const FX_URL = "https://open.er-api.com/v6/latest/USD";

const isFxResponse = (
  value: unknown,
): value is { result: string; time_last_update_unix: number; rates: { MYR: number } } => {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const rates = v.rates as Record<string, unknown> | undefined;
  return (
    v.result === "success" &&
    typeof v.time_last_update_unix === "number" &&
    typeof rates?.MYR === "number"
  );
};

/** Latest USD→MYR mid-market rate. Throws when offline or the response is unexpected. */
export const fetchUsdMyr = async (): Promise<FxRate> => {
  const response = await fetch(FX_URL);
  if (!response.ok) throw new Error(`FX request failed: ${response.status}`);
  const body: unknown = await response.json();
  if (!isFxResponse(body)) throw new Error("Unexpected FX response");
  return { rate: body.rates.MYR, updatedAt: body.time_last_update_unix * 1000 };
};

/** USD amount → RM in sen, including a bank fee percentage (e.g. 1 for 1%). */
export const usdToSen = (usd: number, rate: number, feePercent: number): number =>
  Math.round(usd * rate * (1 + feePercent / 100) * 100);
