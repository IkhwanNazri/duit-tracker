import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, space } from "../lib/theme";
import { TABS, type TabKey } from "../screens/tabs";

export const TabBar = ({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Pressable key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab} hitSlop={6}>
            <View style={[styles.indicator, isActive && styles.indicatorActive]} />
            <Text
              style={{
                fontFamily: isActive ? fonts.strong : fonts.label,
                fontSize: 13,
                color: isActive ? colors.navyDeep : colors.muted,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: space.xs,
  },
  tab: { flex: 1, alignItems: "center", gap: 6, paddingVertical: space.sm },
  indicator: { width: 28, height: 4, borderRadius: 2, backgroundColor: "transparent" },
  indicatorActive: { backgroundColor: colors.yellow },
});
