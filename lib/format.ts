const groupThousands = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** 123456 → "RM 1,234.56" */
export const formatRM = (sen: number): string => {
  const ringgit = groupThousands(Math.floor(Math.abs(sen) / 100));
  const cents = (Math.abs(sen) % 100).toString().padStart(2, "0");
  return `${sen < 0 ? "-" : ""}RM ${ringgit}.${cents}`;
};

/** 123456 → "RM 1,235" (rounded, for headline numbers and goals). */
export const formatRMShort = (sen: number): string =>
  `${sen < 0 ? "-" : ""}RM ${groupThousands(Math.round(Math.abs(sen) / 100))}`;

/** "15,000.50" / "15000" / "12.3" → sen. Returns null for anything else. */
export const parseAmountToSen = (input: string): number | null => {
  const cleaned = input.replace(/[,\s]/g, "").replace(/^RM/i, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const [ringgit = "0", sen = ""] = cleaned.split(".");
  return Number(ringgit) * 100 + Number(sen.padEnd(2, "0"));
};

const pad = (n: number) => n.toString().padStart(2, "0");

export const MONTHS = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const MONTHS_LONG = [
  "Januari", "Februari", "Mac", "April", "Mei", "Jun",
  "Julai", "Ogos", "September", "Oktober", "November", "Disember",
];

/** Epoch ms → "22:18" */
export const formatTime = (ms: number): string => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Epoch ms → "5 Dis, 22:18" in device local time. */
export const formatDateTime = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${formatTime(ms)}`;
};

/** Date → "Disember 2026" */
export const formatMonthYear = (d: Date): string => `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;

/** Epoch ms → "Hari ini" / "Semalam" / "4 Dis 2026" */
export const formatDayLabel = (ms: number, now = Date.now()): string => {
  const day = new Date(ms);
  const today = new Date(now);
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(day)) / 86_400_000);
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Semalam";
  return `${day.getDate()} ${MONTHS[day.getMonth()]} ${day.getFullYear()}`;
};
