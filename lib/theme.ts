import type { Source } from "./parsers";

export const colors = {
  navy: "#0E2A66",
  navyDeep: "#091C47",
  navySoft: "#E7ECF7",
  blue: "#1F5BD8",
  yellow: "#FFC20E",
  yellowSoft: "#FFF4CC",
  paper: "#F6F4EE",
  card: "#FFFFFF",
  ink: "#0F172A",
  muted: "#667085",
  faint: "#98A2B3",
  line: "#E7E3D8",
  in: "#12804A",
  inSoft: "#E3F4EA",
  out: "#C2410C",
  outSoft: "#FDEBE1",
  white: "#FFFFFF",
} as const;

/** Font family names = file names in assets/fonts (embedded by the expo-font plugin). */
export const fonts = {
  display: "BricolageGrotesque_800ExtraBold",
  title: "BricolageGrotesque_700Bold",
  body: "Manrope_500Medium",
  label: "Manrope_600SemiBold",
  strong: "Manrope_700Bold",
} as const;

export const SOURCES: Source[] = ["maybank", "aeon", "tng"];

export const sourceStyle: Record<Source, { label: string; short: string; bg: string; fg: string }> = {
  maybank: { label: "Maybank", short: "M", bg: "#FFC20E", fg: "#111111" },
  aeon: { label: "AEON Bank", short: "A", bg: "#D6006F", fg: "#FFFFFF" },
  tng: { label: "TNG eWallet", short: "T", bg: "#005ABB", fg: "#FFFFFF" },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 } as const;
