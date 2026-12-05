import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, gradients, radius, shadow, space } from "../lib/theme";
import { TABS, type TabKey } from "../screens/tabs";
import { Icon } from "./ui";

const CENTER: TabKey = "kalkulator";

/** Floating rounded bar with a raised round action in the middle. */
export const TabBar = ({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.sm) }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          if (tab.key === CENTER) {
            return (
              <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.centerSlot}>
                <LinearGradient colors={gradients.action} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.centerButton}>
                  <Icon name={tab.iconActive} size={28} color={colors.white} />
                </LinearGradient>
                <Text style={[styles.label, { color: isActive ? colors.blue : colors.muted }]}>{tab.label}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab} hitSlop={4}>
              <Icon name={isActive ? tab.iconActive : tab.icon} size={24} color={isActive ? colors.blue : colors.faint} />
              <Text style={[styles.label, { color: isActive ? colors.blue : colors.muted }]}>{tab.label}</Text>
              <View style={[styles.dot, isActive && { backgroundColor: colors.blue }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.md },
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    paddingTop: space.sm,
    paddingBottom: space.xs,
    ...shadow,
    shadowOpacity: 0.16,
  },
  tab: { flex: 1, alignItems: "center", gap: 2, paddingVertical: space.xs },
  label: { fontFamily: fonts.label, fontSize: 11.5 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "transparent", marginTop: 2 },
  centerSlot: { flex: 1, alignItems: "center", gap: 4, marginTop: -34 },
  centerButton: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: colors.card,
    ...shadow,
    shadowOpacity: 0.3,
  },
});

/** Space screens leave at the bottom so content is not hidden under the floating bar. */
export const TAB_BAR_SPACE = 120;
