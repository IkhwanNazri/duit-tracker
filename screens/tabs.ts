export type TabKey = "utama" | "transaksi" | "simpanan" | "kalkulator";

export const TABS: { key: TabKey; label: string }[] = [
  { key: "utama", label: "Utama" },
  { key: "transaksi", label: "Transaksi" },
  { key: "simpanan", label: "Simpanan" },
  { key: "kalkulator", label: "USD → RM" },
];
