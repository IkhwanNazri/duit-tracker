import { StyleSheet, View } from "react-native";
import type { TransactionRow } from "../lib/db";
import { formatRM, formatTime } from "../lib/format";
import { colors, sourceStyle, space } from "../lib/theme";
import { SourceBadge, Txt } from "./ui";

/** "Keluar dari Maybank" / "Masuk ke TNG eWallet" / "Pindahan sendiri" */
export const describeTransaction = (t: TransactionRow) => {
  const account = sourceStyle[t.source].label;
  const isIn = t.direction === "in";
  const headline = t.is_internal
    ? `Pindahan sendiri · ${isIn ? "masuk ke" : "keluar dari"} ${account}`
    : `${isIn ? "Masuk ke" : "Keluar dari"} ${account}`;

  const who = t.counterparty ? `${isIn ? "Dari" : "Ke"} ${t.counterparty}` : null;
  const via = t.destination ? t.destination : t.method === "bayaran" ? "Bayaran" : t.method === "duitnow" ? "DuitNow" : "Pindahan";
  const detail = [who, via].filter(Boolean).join(" · ");

  return { headline, detail };
};

export const TransactionItem = ({ item }: { item: TransactionRow }) => {
  const isIn = item.direction === "in";
  const { headline, detail } = describeTransaction(item);
  const amountColor = item.is_internal ? colors.muted : isIn ? colors.in : colors.out;

  return (
    <View style={styles.row}>
      <SourceBadge source={item.source} />
      <View style={styles.main}>
        <Txt variant="strong" numberOfLines={1}>
          {headline}
        </Txt>
        <Txt variant="caption" color={colors.muted} numberOfLines={1}>
          {detail} · {formatTime(item.occurred_at)}
        </Txt>
      </View>
      <Txt variant="number" color={amountColor}>
        {isIn ? "+" : "−"}
        {formatRM(item.amount_sen)}
      </Txt>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md },
  main: { flex: 1, gap: 2 },
});
