import type { Source } from "./parsers";

export const colors = {
  // Blues (hero, primary)
  blue: "#2F5BEA",
  blueBright: "#4C7DFF",
  blueLight: "#7FA6FF",
  blueDeep: "#1B3BB3",
  blueInk: "#13246B",
  blueSoft: "#E8EEFF",
  // Center action (blue → violet, like the SPB app)
  violet: "#5B2FD6",
  // Accents
  yellow: "#FFC20E",
  yellowSoft: "#FFF4CC",
  coral: "#FF5F6D",
  coralLight: "#FF8A95",
  coralSoft: "#FFE8EA",
  green: "#12A060",
  greenSoft: "#E2F6EC",
  // Neutrals
  bg: "#F2F5FC",
  card: "#FFFFFF",
  ink: "#101828",
  muted: "#667085",
  faint: "#98A2B3",
  line: "#E4E9F5",
  white: "#FFFFFF",
  // Backwards-compatible names
  navy: "#1B3BB3",
  navyDeep: "#13246B",
  navySoft: "#E8EEFF",
  paper: "#F2F5FC",
  in: "#12A060",
  inSoft: "#E2F6EC",
  out: "#E5484D",
  outSoft: "#FFE8EA",
} as const;

export const gradients = {
  hero: [colors.blueDeep, colors.blue, colors.blueBright] as const,
  header: ["#1E3FBF", "#3F6CF5", "#F2F5FC"] as const,
  action: [colors.blue, colors.violet] as const,
  coral: [colors.coral, colors.coralLight] as const,
  yellow: ["#FFD34D", "#FFF1C2"] as const,
};

/** Font family names = file names in assets/fonts (embedded by the expo-font plugin). */
export const fonts = {
  display: "PlusJakartaSans_800ExtraBold",
  title: "PlusJakartaSans_700Bold",
  body: "PlusJakartaSans_500Medium",
  label: "PlusJakartaSans_600SemiBold",
  strong: "PlusJakartaSans_700Bold",
} as const;

export const SOURCES: Source[] = ["maybank", "aeon", "tng"];

export const sourceStyle: Record<
  Source,
  { label: string; short: string; bg: string; fg: string; gradient: readonly [string, string, string] }
> = {
  maybank: { label: "Maybank", short: "M", bg: "#FFC20E", fg: "#111111", gradient: ["#1B3BB3", "#2F5BEA", "#4C7DFF"] },
  aeon: { label: "AEON Bank", short: "A", bg: "#D6006F", fg: "#FFFFFF", gradient: ["#6A1FD0", "#9B3BE0", "#E0489B"] },
  tng: { label: "TNG eWallet", short: "T", bg: "#005ABB", fg: "#FFFFFF", gradient: ["#0047A8", "#1677E8", "#3FA2FF"] },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const shadow = {
  shadowColor: "#1B3BB3",
  shadowOpacity: 0.12,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
} as const;

/** Picture options for goals (rendered large on a coloured tile, like AEON Savings Pots). */
export const GOAL_ICONS = ["💍", "🚗", "🏠", "📱", "💻", "✈️", "🎓", "🕋", "🛵", "🎁", "🏥", "💰"] as const;
export const GOAL_TILE_COLORS = ["#FFE3EC", "#E3ECFF", "#FFF1C7", "#E2F6EC", "#EFE6FF", "#FFE8DC"] as const;
