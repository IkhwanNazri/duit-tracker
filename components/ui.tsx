import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps, ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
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
import { colors, fonts, radius, shadow, sourceStyle, space } from "../lib/theme";

export type IconName = ComponentProps<typeof Ionicons>["name"];

type Variant = "hero" | "display" | "title" | "heading" | "body" | "label" | "strong" | "caption" | "number";

const variantStyle: Record<Variant, TextStyle> = {
  hero: { fontFamily: fonts.display, fontSize: 38, letterSpacing: -1.2 },
  display: { fontFamily: fonts.display, fontSize: 30, letterSpacing: -0.8 },
  title: { fontFamily: fonts.display, fontSize: 24, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.title, fontSize: 17, letterSpacing: -0.2 },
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

export const Icon = ({ name, size = 20, color = colors.ink }: { name: IconName; size?: number; color?: string }) => (
  <Ionicons name={name} size={size} color={color} />
);

/** Round tinted circle with an icon, used as a leading visual everywhere. */
export const IconCircle = ({
  name,
  bg = colors.blueSoft,
  color = colors.blue,
  size = 40,
}: {
  name: IconName;
  bg?: string;
  color?: string;
  size?: number;
}) => (
  <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
    <Icon name={name} size={size * 0.5} color={color} />
  </View>
);

export const IconButton = ({
  name,
  onPress,
  bg = "rgba(255,255,255,0.2)",
  color = colors.white,
  size = 40,
}: {
  name: IconName;
  onPress: () => void;
  bg?: string;
  color?: string;
  size?: number;
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={8}
    style={({ pressed }) => [
      styles.center,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, transform: [{ scale: pressed ? 0.94 : 1 }] },
    ]}
  >
    <Icon name={name} size={size * 0.5} color={color} />
  </Pressable>
);

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.card, style]}>{children}</View>
);

/** Gradient card with soft decorative circles (depth without images). */
export const GradientCard = ({
  colors: gradient,
  children,
  style,
}: {
  colors: readonly [string, string, ...string[]];
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) => (
  <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.gradientCard, style]}>
    <View style={[styles.bubble, { width: 180, height: 180, top: -60, right: -50 }]} />
    <View style={[styles.bubble, { width: 110, height: 110, bottom: -40, right: 70, opacity: 0.6 }]} />
    {children}
  </LinearGradient>
);

export const SourceBadge = ({ source, size = 36 }: { source: Source; size?: number }) => {
  const s = sourceStyle[source];
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size * 0.32, backgroundColor: s.bg }]}>
      <Text style={{ fontFamily: fonts.display, color: s.fg, fontSize: size * 0.44 }}>{s.short}</Text>
    </View>
  );
};

export const Pill = ({ label, bg, fg, icon }: { label: string; bg: string; fg: string; icon?: IconName }) => (
  <View style={[styles.pill, { backgroundColor: bg }]}>
    {icon ? <Icon name={icon} size={13} color={fg} /> : null}
    <Text style={{ fontFamily: fonts.label, fontSize: 12, color: fg }}>{label}</Text>
  </View>
);

export const ProgressBar = ({
  ratio,
  track = colors.blueSoft,
  fill = colors.blue,
  height = 10,
}: {
  ratio: number;
  track?: string;
  fill?: string;
  height?: number;
}) => (
  <View style={[styles.track, { backgroundColor: track, height }]}>
    <View
      style={[
        styles.fill,
        { backgroundColor: fill, width: `${Math.max(3, Math.round(Math.min(1, Math.max(0, ratio)) * 100))}%` },
      ]}
    />
  </View>
);

export const Button = ({
  label,
  onPress,
  kind = "primary",
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "ghost" | "danger" | "light";
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) => {
  const palette = {
    primary: { bg: colors.blue, fg: colors.white, border: colors.blue },
    secondary: { bg: colors.card, fg: colors.blue, border: colors.line },
    ghost: { bg: "transparent", fg: colors.blue, border: "transparent" },
    danger: { bg: "transparent", fg: colors.out, border: colors.outSoft },
    light: { bg: colors.white, fg: colors.blueDeep, border: colors.white },
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={palette.fg} /> : null}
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
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
}) => (
  <View style={styles.segmented}>
    {options.map((o) => {
      const active = o.value === value;
      return (
        <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segment, active && styles.segmentActive]}>
          {o.icon ? <Icon name={o.icon} size={16} color={active ? colors.white : colors.muted} /> : null}
          <Text style={{ fontFamily: fonts.strong, fontSize: 14, color: active ? colors.white : colors.muted }}>
            {o.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export const Chip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
  <Pressable onPress={onPress} style={[styles.chip, active ? styles.chipActive : null]}>
    <Text style={{ fontFamily: fonts.label, fontSize: 13, color: active ? colors.white : colors.blueDeep }}>{label}</Text>
  </Pressable>
);

/** Bottom sheet modal with keyboard handling. */
export const Sheet = ({
  visible,
  onClose,
  title,
  icon,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  icon?: IconName;
  children: ReactNode;
}) => (
  <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.grabber} />
        <ScrollView contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled">
          <View style={styles.sheetHeader}>
            {icon ? <IconCircle name={icon} /> : null}
            <Txt variant="title" style={{ flex: 1 }}>
              {title}
            </Txt>
            <IconButton name="close" onPress={onClose} bg={colors.bg} color={colors.muted} size={36} />
          </View>
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, ...shadow, shadowOpacity: 0.07 },
  gradientCard: { borderRadius: radius.lg, padding: space.xl, overflow: "hidden" },
  bubble: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
  },
  track: { borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill },
  button: {
    minHeight: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: space.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  field: { gap: 6 },
  input: {
    fontFamily: fonts.label,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: 14,
  },
  segmented: { flexDirection: "row", backgroundColor: colors.card, borderRadius: radius.md, padding: 4, ...shadow, shadowOpacity: 0.05 },
  segment: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  segmentActive: { backgroundColor: colors.blue },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.blue },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(19,36,107,0.45)" },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: "92%" },
  grabber: { width: 44, height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: "center", marginTop: space.sm },
  sheetContent: { padding: space.xl, paddingTop: space.md, gap: space.md },
  sheetHeader: { flexDirection: "row", alignItems: "center", gap: space.md, marginBottom: space.xs },
});
