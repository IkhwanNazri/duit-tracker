import type { IconName } from "../components/ui";

export type TabKey = "utama" | "transaksi" | "kalkulator" | "simpanan" | "tetapan";

/** The middle tab is drawn as the raised round button. */
export const TABS: { key: TabKey; label: string; icon: IconName; iconActive: IconName }[] = [
  { key: "utama", label: "Utama", icon: "home-outline", iconActive: "home" },
  { key: "transaksi", label: "Transaksi", icon: "swap-vertical-outline", iconActive: "swap-vertical" },
  { key: "kalkulator", label: "USD → RM", icon: "calculator-outline", iconActive: "calculator" },
  { key: "simpanan", label: "Simpanan", icon: "wallet-outline", iconActive: "wallet" },
  { key: "tetapan", label: "Tetapan", icon: "settings-outline", iconActive: "settings" },
];
