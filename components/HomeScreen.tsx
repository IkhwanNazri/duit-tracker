import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { RawNotificationRow, TransactionRow } from "../lib/db";
import { formatDateTime, formatRM, SOURCE_LABEL } from "../lib/format";
import { openPermissionSettings } from "../modules/notification-listener/src";
import { useLedger } from "./useLedger";

type Tab = "transaksi" | "mentah";

const colors = {
  bg: "#F6F6F4",
  card: "#FFFFFF",
  text: "#18181B",
  muted: "#71717A",
  border: "#E4E4E7",
  in: "#15803D",
  out: "#B91C1C",
  accent: "#1D4ED8",
  warnBg: "#FEF3C7",
  warnText: "#92400E",
};

const TransactionItem = ({ item }: { item: TransactionRow }) => {
  const isIn = item.direction === "in";
  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.counterparty ?? item.method}
        </Text>
        <Text style={styles.rowMeta}>
          {SOURCE_LABEL[item.source]} · {formatDateTime(item.occurred_at)}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isIn ? colors.in : colors.out }]}>
        {isIn ? "+" : "−"}
        {formatRM(item.amount_sen)}
      </Text>
    </View>
  );
};

const shareRaw = (item: RawNotificationRow) =>
  Share.share({ message: `App: ${item.app_name}\nTitle: ${item.title}\nText: ${item.text}` });

const RawItem = ({ item }: { item: RawNotificationRow }) => (
  <Pressable style={styles.rawRow} onLongPress={() => void shareRaw(item)}>
    <View style={styles.rawHeader}>
      <Text style={styles.rowMeta}>
        {item.app_name} · {formatDateTime(item.posted_at)}
      </Text>
      <Text style={[styles.badge, item.transaction_id ? styles.badgeOk : styles.badgeNo]}>
        {item.transaction_id ? "Dikenali" : "Tak dikenali"}
      </Text>
    </View>
    <Text style={styles.rowTitle}>{item.title}</Text>
    <Text style={styles.rawText}>{item.text}</Text>
  </Pressable>
);

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("transaksi");
  const { summary, transactions, raw, hasPermission, refreshing, refresh, reparse } = useLedger();

  const onReparse = async () => {
    const matched = await reparse();
    Alert.alert("Proses semula", `${matched} notifikasi baru dikenali.`);
  };

  const refreshControl = <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Text style={styles.heading}>Duit Tracker</Text>

      {!hasPermission && (
        <Pressable style={styles.warn} onPress={openPermissionSettings}>
          <Text style={styles.warnText}>
            Akses notifikasi belum dibenarkan. Tekan sini dan hidupkan "Duit Tracker".
          </Text>
        </Pressable>
      )}

      <View style={styles.summary}>
        <Text style={styles.rowMeta}>Bulan ini</Text>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.rowMeta}>Masuk</Text>
            <Text style={[styles.summaryAmount, { color: colors.in }]}>{formatRM(summary.inSen)}</Text>
          </View>
          <View>
            <Text style={styles.rowMeta}>Keluar</Text>
            <Text style={[styles.summaryAmount, { color: colors.out }]}>{formatRM(summary.outSen)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.tabs}>
        {(["transaksi", "mentah"] as const).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === "transaksi" ? "Transaksi" : "Notifikasi"}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === "transaksi" ? (
        <FlatList
          data={transactions}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <TransactionItem item={item} />}
          refreshControl={refreshControl}
          ListEmptyComponent={<Text style={styles.empty}>Belum ada transaksi.</Text>}
        />
      ) : (
        <FlatList
          data={raw}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <RawItem item={item} />}
          refreshControl={refreshControl}
          ListHeaderComponent={
            <View style={styles.rawToolbar}>
              <Text style={styles.rowMeta}>Tekan lama untuk kongsi teks.</Text>
              <Pressable onPress={() => void onReparse()}>
                <Text style={styles.link}>Proses semula</Text>
              </Pressable>
            </View>
          }
          ListEmptyComponent={<Text style={styles.empty}>Belum ada notifikasi bank.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16 },
  heading: { fontSize: 24, fontWeight: "700", color: colors.text, marginTop: 12, marginBottom: 12 },
  warn: { backgroundColor: colors.warnBg, borderRadius: 12, padding: 12, marginBottom: 12 },
  warnText: { color: colors.warnText },
  summary: { backgroundColor: colors.card, borderRadius: 16, padding: 16, gap: 8, marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryAmount: { fontSize: 20, fontWeight: "700", fontVariant: ["tabular-nums"] },
  tabs: { flexDirection: "row", backgroundColor: colors.border, borderRadius: 10, padding: 3, marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: "center" },
  tabActive: { backgroundColor: colors.card },
  tabText: { color: colors.muted, fontWeight: "600" },
  tabTextActive: { color: colors.text },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 12,
  },
  rowMain: { flex: 1, gap: 2 },
  rowTitle: { color: colors.text, fontWeight: "600" },
  rowMeta: { color: colors.muted, fontSize: 12 },
  amount: { fontWeight: "700", fontVariant: ["tabular-nums"] },
  rawRow: {
    paddingVertical: 12,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rawHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rawText: { color: colors.text },
  rawToolbar: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 },
  badge: { fontSize: 11, fontWeight: "600", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeOk: { backgroundColor: "#DCFCE7", color: colors.in },
  badgeNo: { backgroundColor: "#FEE2E2", color: colors.out },
  link: { color: colors.accent, fontWeight: "600" },
  empty: { color: colors.muted, textAlign: "center", marginTop: 32 },
});
