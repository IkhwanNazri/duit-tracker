import { StyleSheet, View } from "react-native";
import type { TransactionRow } from "../lib/db";
import { formatRM, formatTime } from "../lib/format";
import { colors, sourceStyle, space } from "../lib/theme";
import { Icon, SourceBadge, Txt } from "./ui";

/** "Keluar · Maybank" / "Masuk · TNG eWallet" / "Pindahan sendiri · AEON Bank" */
export const describeTransaction = (t: TransactionRow) => {
  const account = sourceStyle[t.source].label;
  const isIn = t.direction === "in";
  const headline = t.is_internal ? `Pindahan sendiri` : isIn ? "Duit masuk" : "Duit keluar";
  const who = t.counterparty ?? (t.method === "bayaran" ? "Bayaran" : t.method === "duitnow" ? "DuitNow" : "Pindahan");
  return { headline, detail: `${account} · ${who}` };
};

export const TransactionItem = ({ item }: { item: TransactionRow }) => {
  const isIn = item.direction === "in";
  const { headline, detail } = describeTransaction(item);
  const tone = item.is_internal
    ? { color: colors.muted, icon: "swap-horizontal" as const, bg: colors.blueSoft, iconColor: colors.blue }
    : isIn
      ? { color: colors.green, icon: "arrow-down" as const, bg: colors.greenSoft, iconColor: colors.green }
      : { color: colors.out, icon: "arrow-up" as const, bg: colors.outSoft, iconColor: colors.out };

  return (
    <View style={styles.row}>
      <View>
        <SourceBadge source={item.source} size={42} />
        <View style={[styles.arrow, { backgroundColor: tone.bg }]}>
          <Icon name={tone.icon} size={12} color={tone.iconColor} />
        </View>
      </View>
      <View style={styles.main}>
        <Txt variant="strong" numberOfLines={1}>
          {headline}
        </Txt>
        <Txt variant="caption" color={colors.muted} numberOfLines={1}>
          {detail}
        </Txt>
      </View>
      <View style={styles.right}>
        <Txt variant="number" color={tone.color}>
          {isIn ? "+" : "−"}
          {formatRM(item.amount_sen)}
        </Txt>
        <Txt variant="caption" color={colors.faint}>
          {formatTime(item.occurred_at)}
        </Txt>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md },
  main: { flex: 1, gap: 2 },
  right: { alignItems: "flex-end", gap: 2 },
  arrow: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
});
