import { parseAeon } from "./aeon";
import { parseMaybank } from "./maybank";
import { parseTng } from "./tng";
import type { NotificationInput, ParsedTransaction, Parser, Source } from "./types";

export type { Direction, NotificationInput, ParsedTransaction, Source } from "./types";

/** Bump when parsers change; the app re-parses all stored notifications. */
export const PARSER_VERSION = 2;

const parsers: Record<Source, Parser> = {
  maybank: parseMaybank,
  aeon: parseAeon,
  tng: parseTng,
};

/** Maps the Android app (package name or label) MacroDroid reports to a source. */
export const detectSource = (app: string): Source | null => {
  const value = app.toLowerCase();
  if (value.includes("mae") || value.includes("maybank")) return "maybank";
  if (value.includes("aeon")) return "aeon";
  if (value.includes("tng") || value.includes("touchngo") || value.includes("touch 'n go")) return "tng";
  return null;
};

export const parseNotification = (
  source: Source,
  input: NotificationInput,
): ParsedTransaction | null => parsers[source](input);
