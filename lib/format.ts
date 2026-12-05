/** 123456 → "RM 1,234.56" */
export const formatRM = (sen: number): string => {
  const ringgit = Math.floor(Math.abs(sen) / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const cents = (Math.abs(sen) % 100).toString().padStart(2, "0");
  return `${sen < 0 ? "-" : ""}RM ${ringgit}.${cents}`;
};

const pad = (n: number) => n.toString().padStart(2, "0");

const MONTHS = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];

/** Epoch ms → "5 Dis, 22:18" in device local time. */
export const formatDateTime = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const SOURCE_LABEL = { maybank: "Maybank", aeon: "AEON", tng: "TNG" } as const;
