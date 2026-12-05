import type { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import type { Source } from "../lib/parsers";
import { colors, fonts, radius, sourceStyle, space } from "../lib/theme";

type Variant = "display" | "title" | "heading" | "body" | "label" | "strong" | "caption" | "number";

const variantStyle: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.display, fontSize: 34, letterSpacing: -0.8 },
  title: { fontFamily: fonts.title, fontSize: 26, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.title, fontSize: 18, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.label, fontSize: 14 },
  strong: { fontFamily: fonts.strong, fontSize: 15 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  number: { fontFamily: fonts.strong, fontSize: 15, fontVariant: ["tabular-nums"] },
};

export const Txt = ({
  variant = "body",
  color = colors.ink,
  style,
  children,
  numberOfLines,
}: {
  variant?: Variant;
  color?: string;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  numberOfLines?: number;
}) => (
  <Text style={[variantStyle[variant], { color }, style]} numberOfLines={numberOfLines}>
    {children}
  </Text>
);

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const SourceBadge = ({ source, size = 36 }: { source: Source; size?: number }) => {
  const s = sourceStyle[source];
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: s.bg }]}>
      <Text style={{ fontFamily: fonts.display, color: s.fg, fontSize: size * 0.45 }}>{s.short}</Text>
    </View>
  );
};

export const Pill = ({ label, bg, fg }: { label: string; bg: string; fg: string }) => (
  <View style={[styles.pill, { backgroundColor: bg }]}>
    <Text style={{ fontFamily: fonts.label, fontSize: 12, color: fg }}>{label}</Text>
  </View>
);

export const ProgressBar = ({ ratio, track = colors.navySoft, fill = colors.yellow }: {
  ratio: number;
  track?: string;
  fill?: string;
}) => (
  <View style={[styles.track, { backgroundColor: track }]}>
    <View style={[styles.fill, { backgroundColor: fill, width: `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%` }]} />
  </View>
);

export const Button = ({
  label,
  onPress,
  kind = "primary",
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "ghost" | "danger";
  style?: StyleProp<ViewStyle>;
}) => {
  const palette = {
    primary: { bg: colors.yellow, fg: colors.navyDeep, border: colors.yellow },
    secondary: { bg: colors.card, fg: colors.navy, border: colors.line },
    ghost: { bg: "transparent", fg: colors.blue, border: "transparent" },
    danger: { bg: "transparent", fg: colors.out, border: colors.outSoft },
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Text style={{ fontFamily: fonts.strong, fontSize: 15, color: palette.fg }}>{label}</Text>
    </Pressable>
  );
};

export const Field = ({ label, hint, ...input }: TextInputProps & { label: string; hint?: string }) => (
  <View style={styles.field}>
    <Txt variant="label" color={colors.muted}>
      {label}
    </Txt>
    <TextInput placeholderTextColor={colors.faint} {...input} style={[styles.input, input.style]} />
    {hint ? (
      <Txt variant="caption" color={colors.faint}>
        {hint}
      </Txt>
    ) : null}
  </View>
);

export const Segmented = <T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) => (
  <View style={styles.segmented}>
    {options.map((o) => {
      const active = o.value === value;
      return (
        <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segment, active && styles.segmentActive]}>
          <Text style={{ fontFamily: fonts.strong, fontSize: 14, color: active ? colors.navyDeep : colors.muted }}>
            {o.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export const Chip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
  <Pressable onPress={onPress} style={[styles.chip, active ? styles.chipActive : null]}>
    <Text style={{ fontFamily: fonts.label, fontSize: 13, color: active ? colors.white : colors.navy }}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  badge: { alignItems: "center", justifyContent: "center" },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: "flex-start" },
  track: { height: 10, borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill },
  button: {
    minHeight: 48,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  field: { gap: 6 },
  input: {
    fontFamily: fonts.label,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: colors.navySoft,
    borderRadius: radius.md,
    padding: 4,
  },
  segment: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10 },
  segmentActive: { backgroundColor: colors.yellow },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
});
